/*!
 * z-machine.js — a small Z-machine (v5/v8) interpreter in JavaScript.
 *
 * Copyright (c) 2025-2026 David Seegert
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * Supports the v5/v8 opcodes emitted by the if-lang Z-code compiler:
 *   - full Z-string decoding (abbreviations, shifts, 10-bit ZSCII escapes)
 *   - per-story Unicode translation table
 *   - dictionary tokenisation and @aread input
 *   - stacked calls/locals, branches, arithmetic, memory access
 *   - @save / @restore through pluggable handlers (or in-memory by default)
 *   - v5/v8 upper-window status line and native style/colour events
 *
 * The core interpreter is dependency-free. It works both as a standalone
 * script (window.ZMachine) and as a CommonJS module (require('./z-machine')).
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else if (typeof define === 'function' && define.amd) {
        define([], factory);
    } else {
        root.ZMachine = factory();
    }
}(typeof globalThis !== 'undefined' ? globalThis
  : typeof self !== 'undefined' ? self
  : typeof global !== 'undefined' ? global
  : this, function () {
    'use strict';

    var A2 = "0123456789.,!?_#'\"/\\-:()";
    var DEFAULT_EXTRA = 'äöüÄÖÜß»«';
    var COLOUR_NAMES = [
        'default', 'default', 'black', 'red', 'green', 'yellow',
        'blue', 'magenta', 'cyan', 'white', 'lightgray', 'mediumgray', 'darkgray'
    ];
    var MAX_STEPS = 2000000;

    function int16(v) {
        v = v & 0xFFFF;
        return (v & 0x8000) ? v - 0x10000 : v;
    }

    function u16(v) {
        return v & 0xFFFF;
    }

    function toBytes(input) {
        var out;
        if (input instanceof Uint8Array) {
            out = new Uint8Array(input.length);
            out.set(input);
            return out;
        }
        if (typeof ArrayBuffer !== 'undefined' && input instanceof ArrayBuffer) {
            return new Uint8Array(input.slice(0));
        }
        if (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView && ArrayBuffer.isView(input)) {
            out = new Uint8Array(input.byteLength);
            out.set(new Uint8Array(input.buffer, input.byteOffset, input.byteLength));
            return out;
        }
        if (Object.prototype.toString.call(input) === '[object Array]') {
            out = new Uint8Array(input.length);
            for (var i = 0; i < input.length; i++) {
                out[i] = input[i] & 0xFF;
            }
            return out;
        }
        throw new Error('Z-machine story must be a Uint8Array, ArrayBuffer, or byte array');
    }

    function hex(n) {
        var s = (n >>> 0).toString(16).toUpperCase();
        while (s.length < 4) {
            s = '0' + s;
        }
        return '0x' + s;
    }

    function makeRng(seed) {
        var state = seed >>> 0;
        return function () {
            state = (Math.imul ? Math.imul(state, 1664525) + 1013904223 : (state * 1664525 + 1013904223)) >>> 0;
            return state / 4294967296;
        };
    }

    function ZMachine(story, options) {
        var opts = options || {};
        var bytes = toBytes(story);
        if (bytes.length < 64) {
            throw new Error('Z-machine story too short: ' + bytes.length + ' bytes');
        }

        this.version = bytes[0x00];
        this.divisor = this.version === 8 ? 8 : 4;
        if (this.version !== 5 && this.version !== 8) {
            throw new Error('Unsupported Z-machine version ' + this.version + ' (supported: 5, 8)');
        }

        this.highBase = this.readStory16(bytes, 0x04);
        this.initPC = this.readStory16(bytes, 0x06);
        this.dictAddr = this.readStory16(bytes, 0x08);
        this.objAddr = this.readStory16(bytes, 0x0A);
        this.globalAddr = this.readStory16(bytes, 0x0C);
        this.staticBase = this.readStory16(bytes, 0x0E);
        this.hdrExtAddr = this.readStory16(bytes, 0x36);

        var fileLen = this.readStory16(bytes, 0x1A) * this.divisor;
        if (fileLen !== bytes.length) {
            throw new Error('Story header length ' + fileLen + ' does not match file size ' + bytes.length);
        }

        var checksum = 0;
        for (var i = 0x40; i < bytes.length; i++) {
            checksum = (checksum + bytes[i]) & 0xFFFF;
        }
        var hdrChecksum = this.readStory16(bytes, 0x1C);
        if (checksum !== hdrChecksum) {
            throw new Error('Story checksum mismatch: computed ' + hex(checksum) + ', header ' + hex(hdrChecksum));
        }

        this.screenW = bytes[0x21] || 80;
        this.screenH = bytes[0x20] || 25;
        this.origStory = bytes;

        this.unicodeTbl = {};
        this.unicodeRev = {};
        if (this.hdrExtAddr > 0 && this.hdrExtAddr + 8 <= bytes.length) {
            var extWords = this.readStory16(bytes, this.hdrExtAddr);
            if (extWords >= 3) {
                var uAddr = this.readStory16(bytes, this.hdrExtAddr + 6);
                if (uAddr > 0 && uAddr < bytes.length) {
                    var n = bytes[uAddr];
                    for (var j = 0; j < n && uAddr + 1 + 2 * j + 2 <= bytes.length; j++) {
                        var r = this.readStory16(bytes, uAddr + 1 + 2 * j);
                        var code = 155 + j;
                        this.unicodeTbl[code] = String.fromCharCode(r);
                        if (!this.unicodeRev[r]) {
                            this.unicodeRev[r] = code;
                        }
                    }
                }
            }
        }

        this.onOutput = typeof opts.onOutput === 'function' ? opts.onOutput : function () { };
        this.onStatus = typeof opts.onStatus === 'function' ? opts.onStatus : null;
        this.onError = typeof opts.onError === 'function' ? opts.onError : null;
        this.onSave = typeof opts.onSave === 'function' ? opts.onSave : null;
        this.onRestore = typeof opts.onRestore === 'function' ? opts.onRestore : null;
        this.styleTags = !!opts.styleTags;
        this.maxSteps = opts.maxSteps || MAX_STEPS;
        this.random = typeof opts.random === 'function' ? opts.random : Math.random;

        this.initMemory();
    }

    ZMachine.readStory16 = function (bytes, addr) {
        return (bytes[addr] << 8) | bytes[addr + 1];
    };

    ZMachine.prototype.readStory16 = ZMachine.readStory16;

    ZMachine.prototype.initMemory = function () {
        this.mem = new Uint8Array(this.origStory);
        this.stack = [];
        this.frames = [{
            returnPC: 0,
            storeVar: 0,
            hasStore: false,
            locals: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            numLocals: 0,
            stackBase: 0
        }];
        this.pc = this.initPC;
        this.curWin = 0;
        this.upperRows = 0;
        this.grid = null;
        this.gridRow = 0;
        this.gridCol = 0;
        this.styleFlags = 0;
        this.styleFg = 1;
        this.styleBg = 1;
        this.styleKey = 'default|default|0';
        this.waiting = null;
        this.halted = false;
        this.saved = null;
        this.outBuf = '';
        this.statusSeen = '';
        this.rng = null;
    };

    ZMachine.prototype.resetMemory = function () {
        var hadStyle = this.styleKey && this.styleKey !== 'default|default|0';
        var saved = this.saved;
        var rng = this.rng;
        this.initMemory();
        this.saved = saved;
        this.rng = rng;
        if (hadStyle && this.styleTags) {
            this.outBuf += '<#style_reset #>';
        }
    };

    ZMachine.prototype.read8 = function (addr) {
        if (addr < 0 || addr >= this.mem.length) {
            throw new Error('Z-machine read8 out of bounds: ' + hex(addr));
        }
        return this.mem[addr];
    };

    ZMachine.prototype.read16 = function (addr) {
        if (addr < 0 || addr + 2 > this.mem.length) {
            throw new Error('Z-machine read16 out of bounds: ' + hex(addr));
        }
        return (this.mem[addr] << 8) | this.mem[addr + 1];
    };

    ZMachine.prototype.write8 = function (addr, value) {
        if (addr < 0 || addr >= this.staticBase) {
            throw new Error('Z-machine write8 outside dynamic memory: ' + hex(addr));
        }
        this.mem[addr] = value & 0xFF;
    };

    ZMachine.prototype.write16 = function (addr, value) {
        if (addr < 0 || addr + 2 > this.staticBase) {
            throw new Error('Z-machine write16 outside dynamic memory: ' + hex(addr));
        }
        value = value & 0xFFFF;
        this.mem[addr] = value >> 8;
        this.mem[addr + 1] = value & 0xFF;
    };

    ZMachine.prototype.fetch8 = function () {
        var b = this.read8(this.pc);
        this.pc++;
        return b;
    };

    ZMachine.prototype.fetch16 = function () {
        var v = this.read16(this.pc);
        this.pc += 2;
        return v;
    };

    ZMachine.prototype.topFrame = function () {
        return this.frames[this.frames.length - 1];
    };

    ZMachine.prototype.push = function (v) {
        this.stack.push(v & 0xFFFF);
    };

    ZMachine.prototype.pop = function () {
        var base = this.topFrame().stackBase;
        if (this.stack.length <= base) {
            throw new Error('Z-machine routine stack underflow');
        }
        return this.stack.pop();
    };

    ZMachine.prototype.readVar = function (varNum, inPlace) {
        varNum = varNum & 0xFF;
        if (varNum === 0) {
            var base = this.topFrame().stackBase;
            if (this.stack.length <= base) {
                throw new Error('Z-machine stack underflow reading variable 0');
            }
            if (inPlace) {
                return this.stack[this.stack.length - 1];
            }
            return this.pop();
        }
        if (varNum <= 15) {
            var f = this.topFrame();
            if (varNum > f.numLocals) {
                throw new Error('Z-machine local L' + (varNum - 1) + ' out of range');
            }
            return f.locals[varNum - 1];
        }
        return this.read16(this.globalAddr + 2 * (varNum - 16));
    };

    ZMachine.prototype.writeVar = function (varNum, value, inPlace) {
        varNum = varNum & 0xFF;
        value = value & 0xFFFF;
        if (varNum === 0) {
            if (inPlace) {
                var base = this.topFrame().stackBase;
                if (this.stack.length <= base) {
                    this.push(value);
                    return;
                }
                this.stack[this.stack.length - 1] = value;
                return;
            }
            this.push(value);
            return;
        }
        if (varNum <= 15) {
            var f = this.topFrame();
            if (varNum > f.numLocals) {
                throw new Error('Z-machine local L' + (varNum - 1) + ' out of range');
            }
            f.locals[varNum - 1] = value;
            return;
        }
        this.write16(this.globalAddr + 2 * (varNum - 16), value);
    };

    ZMachine.prototype.callRoutine = function (packed, args, hasStore, storeVar) {
        if (packed === 0) {
            if (hasStore) {
                this.writeVar(storeVar, 0, false);
            }
            return;
        }
        var addr = packed * this.divisor;
        var numLocals = this.read8(addr);
        if (numLocals > 15) {
            throw new Error('Invalid routine local count ' + numLocals + ' at ' + hex(addr));
        }
        var locals = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        for (var i = 0; i < numLocals && i < args.length; i++) {
            locals[i] = args[i] & 0xFFFF;
        }
        this.frames.push({
            returnPC: this.pc,
            storeVar: storeVar,
            hasStore: hasStore,
            locals: locals,
            numLocals: numLocals,
            stackBase: this.stack.length
        });
        this.pc = addr + 1;
    };

    ZMachine.prototype.retRoutine = function (value) {
        if (this.frames.length <= 1) {
            this.halted = true;
            return;
        }
        var f = this.frames.pop();
        this.stack.length = f.stackBase;
        this.pc = f.returnPC;
        if (f.hasStore) {
            this.writeVar(f.storeVar, value, false);
        }
    };

    ZMachine.prototype.doBranch = function (cond) {
        var b0 = this.fetch8();
        var wantTrue = (b0 & 0x80) !== 0;
        var off;
        if (b0 & 0x40) {
            off = b0 & 0x3F;
        } else {
            var b1 = this.fetch8();
            var v = ((b0 & 0x3F) << 8) | b1;
            off = (v & 0x2000) ? v - 16384 : v;
        }
        if (cond === wantTrue) {
            if (off === 0) {
                this.retRoutine(0);
                return;
            }
            if (off === 1) {
                this.retRoutine(1);
                return;
            }
            this.pc += off - 2;
        }
    };

    ZMachine.prototype.allocateUpper = function (rows) {
        if (rows < 0) {
            rows = 0;
        }
        this.upperRows = rows;
        this.grid = [];
        for (var r = 0; r < rows; r++) {
            var row = [];
            for (var c = 0; c < this.screenW; c++) {
                row.push(' ');
            }
            this.grid.push(row);
        }
        this.gridRow = 0;
        this.gridCol = 0;
    };

    ZMachine.prototype.styleKeyFor = function () {
        var fg = (this.styleFg >= 2 && this.styleFg <= 12) ? COLOUR_NAMES[this.styleFg] : 'default';
        var bg = (this.styleBg >= 2 && this.styleBg <= 12) ? COLOUR_NAMES[this.styleBg] : 'default';
        return fg + '|' + bg + '|' + this.styleFlags;
    };

    ZMachine.prototype.emitStyleIfChanged = function () {
        if (!this.styleTags) {
            return;
        }
        var key = this.styleKeyFor();
        if (key === this.styleKey) {
            return;
        }
        this.styleKey = key;
        var fg = (this.styleFg >= 2 && this.styleFg <= 12) ? COLOUR_NAMES[this.styleFg] : 'default';
        var bg = (this.styleBg >= 2 && this.styleBg <= 12) ? COLOUR_NAMES[this.styleBg] : 'default';
        var tags = '<#style_reset #>';
        if (fg !== 'default') {
            tags += '<#' + fg + '#>';
        }
        if (bg !== 'default') {
            tags += '<#bg_' + bg + '#>';
        }
        if (this.styleFlags & 2) {
            tags += '<#bold#>';
        }
        if (this.styleFlags & 4) {
            tags += '<#italic#>';
        }
        if (this.styleFlags & 1) {
            tags += '<#reverse#>';
        }
        if (this.styleFlags & 8) {
            tags += '<#fixed#>';
        }
        this.outBuf += tags;
    };

    ZMachine.prototype.writeChar = function (ch) {
        if (this.curWin === 1) {
            if (this.upperRows <= 0 || !this.grid || this.gridRow < 0 || this.gridRow >= this.upperRows) {
                return;
            }
            if (ch === '\n') {
                this.gridRow++;
                this.gridCol = 0;
                return;
            }
            if (ch === '\r') {
                return;
            }
            if (this.gridCol >= 0 && this.gridCol < this.screenW) {
                this.grid[this.gridRow][this.gridCol] = ch;
            }
            this.gridCol++;
            return;
        }
        this.emitStyleIfChanged();
        this.outBuf += ch;
    };

    ZMachine.prototype.writeString = function (s) {
        for (var i = 0; i < s.length; i++) {
            this.writeChar(s.charAt(i));
        }
    };

    ZMachine.prototype.statusLine = function () {
        if (this.upperRows <= 0 || !this.grid || this.grid.length === 0) {
            return '';
        }
        var row = this.grid[0];
        var end = row.length;
        while (end > 0 && (row[end - 1] === ' ' || row[end - 1] === '\0')) {
            end--;
        }
        return row.slice(0, end).join('');
    };

    ZMachine.prototype.flushOutput = function () {
        if (this.outBuf) {
            var chunk = this.outBuf;
            this.outBuf = '';
            this.onOutput(chunk);
        }
        if (this.onStatus) {
            var status = this.statusLine();
            if (status !== this.statusSeen) {
                this.statusSeen = status;
                this.onStatus(status);
            }
        }
    };

    ZMachine.prototype.emitZSCII = function (code) {
        if (code === 0) {
            return;
        }
        if (code === 13) {
            this.writeChar('\n');
            return;
        }
        if (code >= 32 && code <= 126) {
            this.writeChar(String.fromCharCode(code));
            return;
        }
        if (code >= 155 && code <= 251) {
            if (this.unicodeTbl[code]) {
                this.writeChar(this.unicodeTbl[code]);
                return;
            }
            var def = DEFAULT_EXTRA.charAt(code - 155);
            this.writeChar(def || '?');
            return;
        }
        this.writeChar('?');
    };

    ZMachine.prototype.decodeZString = function (addr) {
        var shift = 0;
        var escState = 0; // 0=none, 1=10-bit high 5, 2=10-bit low 5, 3=abbreviation
        var hi5 = 0;
        var abbrevSet = 0;
        var pos = addr;

        for (;;) {
            var w = this.read16(pos);
            pos += 2;
            var zcs = [(w >> 10) & 0x1F, (w >> 5) & 0x1F, w & 0x1F];
            for (var i = 0; i < 3; i++) {
                var zc = zcs[i];
                if (escState === 1) {
                    hi5 = zc;
                    escState = 2;
                    continue;
                }
                if (escState === 2) {
                    var code = (hi5 << 5) | zc;
                    this.emitZSCII(code);
                    escState = 0;
                    shift = 0;
                    continue;
                }
                if (escState === 3) {
                    var abbrTbl = this.read16(0x18);
                    if (abbrTbl > 0) {
                        var entryAddr = this.read16(abbrTbl + 2 * (32 * (abbrevSet - 1) + zc));
                        if (entryAddr > 0) {
                            this.decodeZString(entryAddr * 2);
                        }
                    }
                    escState = 0;
                    shift = 0;
                    continue;
                }

                if (zc === 0) {
                    this.writeChar(' ');
                    shift = 0;
                } else if (zc >= 1 && zc <= 3) {
                    abbrevSet = zc;
                    escState = 3;
                } else if (zc === 4) {
                    shift = 1;
                } else if (zc === 5) {
                    shift = 2;
                } else {
                    if (shift === 0) {
                        if (zc >= 6 && zc <= 31) {
                            this.writeChar(String.fromCharCode(97 + (zc - 6)));
                        }
                    } else if (shift === 1) {
                        if (zc >= 6 && zc <= 31) {
                            this.writeChar(String.fromCharCode(65 + (zc - 6)));
                        }
                    } else if (shift === 2) {
                        if (zc === 6) {
                            escState = 1;
                        } else if (zc === 7) {
                            this.writeChar('\n');
                        } else if (zc >= 8 && zc - 8 < A2.length) {
                            this.writeChar(A2.charAt(zc - 8));
                        }
                    }
                    shift = 0;
                }
            }
            if (w & 0x8000) {
                break;
            }
        }
        return pos;
    };

    ZMachine.prototype.runeToZSCII = function (cp) {
        if (cp === 10) {
            return 13;
        }
        if (cp === 9) {
            return 32;
        }
        if (cp >= 32 && cp <= 126) {
            return cp;
        }
        if (this.unicodeRev[cp]) {
            return this.unicodeRev[cp];
        }
        return 63; // '?'
    };

    ZMachine.prototype.encodeDictKey = function (tok) {
        var zcs = [];
        for (var i = 0; i < tok.length; i++) {
            if (zcs.length >= 9) {
                break;
            }
            var c = tok[i];
            if (c === 32) {
                zcs.push(0);
            } else if (c >= 97 && c <= 122) {
                zcs.push(6 + (c - 97));
            } else if (c >= 65 && c <= 90) {
                zcs.push(4, 6 + (c - 65));
            } else {
                var idx = A2.indexOf(String.fromCharCode(c));
                if (idx >= 0) {
                    zcs.push(5, 8 + idx);
                } else {
                    zcs.push(5, 6, (c >> 5) & 0x1F, c & 0x1F);
                }
            }
        }
        while (zcs.length < 9) {
            zcs.push(5);
        }
        zcs.length = 9;

        var key = [];
        for (var w = 0; w < 3; w++) {
            var val = (zcs[w * 3] << 10) | (zcs[w * 3 + 1] << 5) | zcs[w * 3 + 2];
            if (w === 2) {
                val |= 0x8000;
            }
            key.push((val >> 8) & 0xFF, val & 0xFF);
        }
        return key;
    };

    ZMachine.prototype.tokenise = function (textBuf, parseBuf) {
        if (textBuf <= 0 || parseBuf <= 0) {
            return;
        }
        var textLen = this.read8(textBuf + 1);
        var raw = [];
        for (var i = 0; i < textLen; i++) {
            raw.push(this.read8(textBuf + 2 + i));
        }

        var numSep = this.read8(this.dictAddr);
        var seps = [];
        for (i = 0; i < numSep; i++) {
            seps.push(this.read8(this.dictAddr + 1 + i));
        }
        var entryLen = this.read8(this.dictAddr + 1 + numSep);
        var numEntries = int16(this.read16(this.dictAddr + 2 + numSep));
        if (numEntries < 0) {
            numEntries = -numEntries;
        }
        var entriesBase = this.dictAddr + 4 + numSep;
        var mem = this.mem;

        function isSep(b) {
            for (var s = 0; s < seps.length; s++) {
                if (b === seps[s]) {
                    return true;
                }
            }
            return false;
        }

        var spans = [];
        var p = 0;
        while (p < raw.length) {
            if (raw[p] === 32 || raw[p] === 9) {
                p++;
                continue;
            }
            if (isSep(raw[p])) {
                spans.push({ pos: p, len: 1 });
                p++;
                continue;
            }
            var start = p;
            while (p < raw.length && raw[p] !== 32 && raw[p] !== 9 && !isSep(raw[p])) {
                p++;
            }
            spans.push({ pos: start, len: p - start });
        }

        var maxToks = this.read8(parseBuf);
        if (spans.length > maxToks) {
            spans.length = maxToks;
        }

        var self = this;
        function lookup(tok) {
            var key = self.encodeDictKey(tok);
            var lo = 0;
            var hi = numEntries - 1;
            while (lo <= hi) {
                var mid = (lo + hi) >> 1;
                var addr = entriesBase + mid * entryLen;
                var cmp = 0;
                for (var k = 0; k < 6; k++) {
                    if (key[k] !== mem[addr + k]) {
                        cmp = key[k] < mem[addr + k] ? -1 : 1;
                        break;
                    }
                }
                if (cmp === 0) {
                    return addr;
                }
                if (cmp < 0) {
                    hi = mid - 1;
                } else {
                    lo = mid + 1;
                }
            }
            return 0;
        }

        this.write8(parseBuf + 1, spans.length);
        for (i = 0; i < spans.length; i++) {
            var sp = spans[i];
            var dictMatch = lookup(raw.slice(sp.pos, sp.pos + sp.len));
            var rec = parseBuf + 2 + i * 4;
            this.write16(rec, dictMatch);
            this.write8(rec + 2, sp.len);
            this.write8(rec + 3, 2 + sp.pos);
        }
    };

    ZMachine.prototype.readOpByType = function (ty) {
        if (ty === 0) {
            return this.fetch16();
        }
        if (ty === 1) {
            return this.fetch8();
        }
        if (ty === 2) {
            return this.readVar(this.fetch8(), false);
        }
        throw new Error('Z-machine omitted operand read');
    };

    ZMachine.prototype.readOperandsVAR = function (numTypeBytes) {
        var types = [];
        for (var t = 0; t < numTypeBytes; t++) {
            var tb = this.fetch8();
            for (var shift = 6; shift >= 0; shift -= 2) {
                types.push((tb >> shift) & 3);
            }
        }
        var ops = [];
        for (var i = 0; i < types.length; i++) {
            if (types[i] === 3) {
                break;
            }
            ops.push(this.readOpByType(types[i]));
        }
        return ops;
    };

    ZMachine.prototype.exportSnapshot = function (storeVar) {
        var mem = [];
        for (var i = 0; i < this.staticBase; i++) {
            mem.push(this.mem[i]);
        }
        var frames = [];
        for (i = 0; i < this.frames.length; i++) {
            var f = this.frames[i];
            frames.push({
                returnPC: f.returnPC,
                storeVar: f.storeVar,
                hasStore: f.hasStore,
                locals: f.locals.slice(),
                numLocals: f.numLocals,
                stackBase: f.stackBase
            });
        }
        return {
            format: 'zmachine-snapshot-1',
            version: this.version,
            mem: mem,
            frames: frames,
            stack: this.stack.slice(),
            pc: this.pc,
            storeVar: storeVar
        };
    };

    ZMachine.prototype.importSnapshot = function (snap, resultVal) {
        if (!snap || !snap.mem || !snap.frames || !snap.stack || typeof snap.pc !== 'number') {
            return false;
        }
        var n = Math.min(this.staticBase, snap.mem.length);
        for (var i = 0; i < n; i++) {
            this.mem[i] = snap.mem[i] & 0xFF;
        }
        this.frames = [];
        for (i = 0; i < snap.frames.length; i++) {
            var f = snap.frames[i];
            var locals = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
            for (var k = 0; k < 15 && k < f.locals.length; k++) {
                locals[k] = f.locals[k] & 0xFFFF;
            }
            this.frames.push({
                returnPC: f.returnPC,
                storeVar: f.storeVar,
                hasStore: !!f.hasStore,
                locals: locals,
                numLocals: f.numLocals,
                stackBase: f.stackBase
            });
        }
        this.stack = [];
        for (i = 0; i < snap.stack.length; i++) {
            this.stack.push(snap.stack[i] & 0xFFFF);
        }
        this.pc = snap.pc;
        this.waiting = null;
        this.writeVar(snap.storeVar, resultVal, false);
        return true;
    };

    ZMachine.prototype.run = function () {
        var steps = 0;
        try {
            while (!this.halted && !this.waiting) {
                if (++steps > this.maxSteps) {
                    throw new Error('Z-machine exceeded instruction limit (' + this.maxSteps + ')');
                }
                this.step();
            }
        } catch (err) {
            this.flushOutput();
            if (this.onError) {
                this.onError(err);
                return;
            }
            throw err;
        }
        this.flushOutput();
    };

    ZMachine.prototype.step = function () {
        var op = this.fetch8();
        var i, a, b, sv, nextPC, code, ops;

        // Extended opcode (0xBE)
        if (op === 0xBE) {
            var extOp = this.fetch8();
            ops = this.readOperandsVAR(1);
            sv = this.fetch8();
            if (extOp === 0x00) { // save
                var snap = this.exportSnapshot(sv);
                var ok = false;
                if (this.onSave) {
                    try {
                        ok = this.onSave(snap) !== false;
                    } catch (e) {
                        ok = false;
                    }
                } else {
                    this.saved = snap;
                    ok = true;
                }
                this.writeVar(sv, ok ? 1 : 0, false);
                return;
            }
            if (extOp === 0x01) { // restore
                var restored = null;
                if (this.onRestore) {
                    try {
                        restored = this.onRestore();
                    } catch (e2) {
                        restored = null;
                    }
                } else {
                    restored = this.saved;
                }
                if (!restored || !this.importSnapshot(restored, 2)) {
                    this.writeVar(sv, 0, false);
                }
                return;
            }
            throw new Error('Unhandled EXT opcode ' + hex(0xBE00 | extOp));
        }

        // Short form (0OP or 1OP)
        if (op >= 0x80 && op <= 0xBF) {
            var opType = (op >> 4) & 3;
            code = op & 0x0F;
            if (opType === 3) {
                switch (code) {
                    case 0x00: // rtrue
                        this.retRoutine(1);
                        return;
                    case 0x01: // rfalse
                        this.retRoutine(0);
                        return;
                    case 0x02: // print
                        nextPC = this.decodeZString(this.pc);
                        this.pc = nextPC;
                        return;
                    case 0x03: // print_ret
                        nextPC = this.decodeZString(this.pc);
                        this.pc = nextPC;
                        this.writeChar('\n');
                        this.retRoutine(1);
                        return;
                    case 0x04: // nop
                        return;
                    case 0x07: // restart
                        this.resetMemory();
                        return;
                    case 0x08: // ret_popped
                        this.retRoutine(this.pop());
                        return;
                    case 0x0A: // quit
                        this.halted = true;
                        return;
                    case 0x0B: // new_line
                        this.writeChar('\n');
                        return;
                    default:
                        throw new Error('Unhandled 0OP opcode ' + hex(op));
                }
            }

            // 1OP
            a = this.readOpByType(opType);
            switch (code) {
                case 0x00: // jz
                    this.doBranch(a === 0);
                    return;
                case 0x08: // call_1s
                    sv = this.fetch8();
                    this.callRoutine(a, [], true, sv);
                    return;
                case 0x0B: // ret
                    this.retRoutine(a);
                    return;
                case 0x0C: // jump
                    this.pc += int16(a) - 2;
                    return;
                case 0x0D: // print_paddr
                    this.decodeZString(a * this.divisor);
                    return;
                case 0x0E: // load (in-place read of variable reference)
                    sv = this.fetch8();
                    this.writeVar(sv, this.readVar(a, true), false);
                    return;
                case 0x0F: // call_1n
                    this.callRoutine(a, [], false, 0);
                    return;
                default:
                    throw new Error('Unhandled 1OP opcode ' + hex(op));
            }
        }

        // Variable form (0xC0..0xFF)
        if (op >= 0xC0) {
            var numTypeBytes = (op === 0xEC || op === 0xFA) ? 2 : 1;
            ops = this.readOperandsVAR(numTypeBytes);
            if ((op & 0x20) === 0) {
                this.exec2OP(op & 0x1F, ops);
                return;
            }
            code = op & 0x1F;
            switch (code) {
                case 0x00:
                case 0x0C: // call_vs / call_vs2
                    sv = this.fetch8();
                    this.callRoutine(ops[0], ops.slice(1), true, sv);
                    return;
                case 0x01: // storew
                    this.write16(ops[0] + 2 * int16(ops[1]), ops[2]);
                    return;
                case 0x02: // storeb
                    this.write8(ops[0] + int16(ops[1]), ops[2]);
                    return;
                case 0x04: // aread
                    sv = this.fetch8();
                    this.waiting = {
                        textBuf: ops[0],
                        parseBuf: ops.length >= 2 ? ops[1] : 0,
                        storeVar: sv
                    };
                    return;
                case 0x05: // print_char
                    this.emitZSCII(ops[0]);
                    return;
                case 0x06: // print_num
                    this.writeString(String(int16(ops[0])));
                    return;
                case 0x07: // random
                    sv = this.fetch8();
                    var maxVal = int16(ops[0]);
                    var res;
                    if (maxVal <= 0) {
                        this.rng = makeRng(maxVal === 0 ? (Date.now() & 0xFFFFFFFF) : -maxVal);
                        res = 0;
                    } else {
                        var rnd = this.rng ? this.rng() : this.random();
                        res = 1 + Math.floor(rnd * maxVal);
                    }
                    this.writeVar(sv, res, false);
                    return;
                case 0x08: // push
                    this.push(ops[0]);
                    return;
                case 0x09: // pull
                    var pv = this.pop();
                    this.writeVar(ops[0], pv, true);
                    return;
                case 0x0A: // split_window
                    this.allocateUpper(int16(ops[0]));
                    return;
                case 0x0B: // set_window
                    this.curWin = int16(ops[0]);
                    return;
                case 0x11: // set_text_style
                    this.styleFlags = ops[0] & 0xFF;
                    return;
                case 0x19:
                case 0x1A: // call_vn / call_vn2
                    this.callRoutine(ops[0], ops.slice(1), false, 0);
                    return;
                case 0x1B: // tokenise
                    this.tokenise(ops[0], ops.length >= 2 ? ops[1] : 0);
                    return;
                case 0x0D: // erase_window
                    var ew = int16(ops[0]);
                    if (ew === 1 || ew === -1) {
                        this.allocateUpper(this.upperRows);
                    }
                    if (ew === 0 || ew === -1) {
                        this.outBuf = '';
                    }
                    return;
                case 0x0E: // erase_line
                    if (this.curWin === 1 && this.grid && this.gridRow >= 0 && this.gridRow < this.upperRows) {
                        var startCol = int16(ops[0]) === 0 ? this.gridCol : 0;
                        for (var col = startCol; col < this.screenW; col++) {
                            this.grid[this.gridRow][col] = ' ';
                        }
                    }
                    return;
                case 0x0F: // set_cursor
                    if (ops.length >= 2) {
                        this.gridRow = int16(ops[0]) - 1;
                        this.gridCol = int16(ops[1]) - 1;
                    }
                    return;
                default:
                    throw new Error('Unhandled VAR opcode ' + hex(op));
            }
        }

        // Long form 2OP (0x00..0x7F)
        var ty0 = (op & 0x40) ? 2 : 1;
        var ty1 = (op & 0x20) ? 2 : 1;
        a = this.readOpByType(ty0);
        b = this.readOpByType(ty1);
        this.exec2OP(op & 0x1F, [a, b]);
    };

    ZMachine.prototype.exec2OP = function (code, ops) {
        var sv, v, i, hit;
        switch (code) {
            case 0x01: // je
                hit = false;
                for (i = 1; i < ops.length; i++) {
                    if (ops[0] === ops[i]) {
                        hit = true;
                        break;
                    }
                }
                this.doBranch(hit);
                return;
            case 0x02: // jl
                this.doBranch(int16(ops[0]) < int16(ops[1]));
                return;
            case 0x03: // jg
                this.doBranch(int16(ops[0]) > int16(ops[1]));
                return;
            case 0x08: // or
                sv = this.fetch8();
                this.writeVar(sv, (ops[0] | ops[1]) & 0xFFFF, false);
                return;
            case 0x09: // and
                sv = this.fetch8();
                this.writeVar(sv, (ops[0] & ops[1]) & 0xFFFF, false);
                return;
            case 0x0D: // store (in-place)
                this.writeVar(ops[0], ops[1], true);
                return;
            case 0x0F: // loadw
                sv = this.fetch8();
                v = this.read16(ops[0] + 2 * int16(ops[1]));
                this.writeVar(sv, v, false);
                return;
            case 0x10: // loadb
                sv = this.fetch8();
                v = this.read8(ops[0] + int16(ops[1]));
                this.writeVar(sv, v, false);
                return;
            case 0x14: // add
                sv = this.fetch8();
                this.writeVar(sv, (int16(ops[0]) + int16(ops[1])) & 0xFFFF, false);
                return;
            case 0x15: // sub
                sv = this.fetch8();
                this.writeVar(sv, (int16(ops[0]) - int16(ops[1])) & 0xFFFF, false);
                return;
            case 0x16: // mul
                sv = this.fetch8();
                this.writeVar(sv, (int16(ops[0]) * int16(ops[1])) & 0xFFFF, false);
                return;
            case 0x17: // div
                sv = this.fetch8();
                if (int16(ops[1]) === 0) {
                    throw new Error('Z-machine division by zero');
                }
                this.writeVar(sv, (int16(ops[0]) / int16(ops[1])) | 0, false);
                return;
            case 0x18: // mod
                sv = this.fetch8();
                if (int16(ops[1]) === 0) {
                    throw new Error('Z-machine modulo by zero');
                }
                this.writeVar(sv, int16(ops[0]) % int16(ops[1]), false);
                return;
            case 0x19: // call_2s
                sv = this.fetch8();
                this.callRoutine(ops[0], ops.slice(1, 2), true, sv);
                return;
            case 0x1A: // call_2n
                this.callRoutine(ops[0], ops.slice(1, 2), false, 0);
                return;
            case 0x1B: // set_colour (v5+)
                this.styleFg = ops[0] & 0xFF;
                this.styleBg = ops[1] & 0xFF;
                return;
            default:
                throw new Error('Unhandled 2OP opcode ' + hex(code));
        }
    };

    ZMachine.prototype.start = function () {
        if (this._started) {
            return;
        }
        this._started = true;
        this.run();
    };

    ZMachine.prototype.isWaitingForInput = function () {
        return !!this.waiting;
    };

    ZMachine.prototype.isHalted = function () {
        return this.halted;
    };

    ZMachine.prototype.sendInput = function (line) {
        if (this.halted || !this.waiting) {
            return false;
        }
        var ws = this.waiting;
        this.waiting = null;

        var raw = (line === null || typeof line === 'undefined') ? '' : String(line);
        raw = raw.replace(/\r?\n$/, '');
        if (typeof raw.normalize === 'function') {
            raw = raw.normalize('NFC');
        }

        var textBuf = ws.textBuf;
        var parseBuf = ws.parseBuf;
        var maxLen = this.read8(textBuf);
        var zbytes = [];
        for (var i = 0; i < raw.length && zbytes.length < maxLen;) {
            var cp = raw.codePointAt ? raw.codePointAt(i) : raw.charCodeAt(i);
            i += (cp > 0xFFFF) ? 2 : 1;
            if (cp === 13 || cp === 10) {
                continue;
            }
            var zb = this.runeToZSCII(cp);
            if (zb >= 65 && zb <= 90) {
                zb += 32;
            }
            zbytes.push(zb);
        }

        this.write8(textBuf + 1, zbytes.length);
        for (i = 0; i < zbytes.length; i++) {
            this.write8(textBuf + 2 + i, zbytes[i]);
        }
        if (parseBuf) {
            this.tokenise(textBuf, parseBuf);
        }
        this.writeVar(ws.storeVar, 13, false);
        this.run();
        return true;
    };

    ZMachine.prototype.resumeWithInput = ZMachine.prototype.sendInput;

    // ---------------------------------------------------------------------
    // Optional browser adapter for the IF website shell.
    // ---------------------------------------------------------------------

    function decodeBase64(b64) {
        if (typeof atob === 'function') {
            var bin = atob(b64);
            var arr = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) {
                arr[i] = bin.charCodeAt(i);
            }
            return arr;
        }
        if (typeof Buffer !== 'undefined') {
            return new Uint8Array(Buffer.from(b64, 'base64'));
        }
        throw new Error('Base64 decoding is not available in this environment');
    }

    function loadStoryBytes(opts, done) {
        if (opts.story) {
            try {
                done(null, toBytes(opts.story));
            } catch (err) {
                done(err);
            }
            return;
        }
        var fallback = opts.base64 || null;
        if (fallback && !opts.url) {
            try {
                done(null, decodeBase64(fallback));
            } catch (e) {
                done(e);
            }
            return;
        }
        if (typeof fetch !== 'function') {
            if (fallback) {
                try {
                    done(null, decodeBase64(fallback));
                    return;
                } catch (e2) { }
            }
            done(new Error('fetch is not available to load ' + (opts.url || 'the story file')));
            return;
        }
        fetch(opts.url).then(function (res) {
            if (!res.ok) {
                throw new Error('HTTP ' + res.status);
            }
            return res.arrayBuffer();
        }).then(function (buf) {
            done(null, new Uint8Array(buf));
        }).catch(function (err) {
            if (fallback) {
                try {
                    done(null, decodeBase64(fallback));
                    return;
                } catch (e3) { }
            }
            done(err);
        });
    }

    function createIFGame(opts) {
        var options = opts || {};
        var gameId = options.id || 'z-machine';
        var meta = options.meta || { id: gameId, language: options.language || 'EN' };

        return {
            meta: meta,
            create: function (host) {
                var onOutput = (host && typeof host.onOutput === 'function') ? host.onOutput : function () { };
                var onStatus = (host && typeof host.onStatus === 'function') ? host.onStatus : function () { };
                var storage = host && host.storage ? host.storage : null;
                var vm = null;
                var started = false;
                var pendingInput = null;
                var storyLoaded = false;

                function saveHandler(snapshot) {
                    var data = JSON.stringify(snapshot);
                    if (storage) {
                        return storage.save('zcode', data) !== false;
                    }
                    try {
                        if (typeof window !== 'undefined' && window.localStorage) {
                            window.localStorage.setItem('if:' + gameId + ':zcode:save', data);
                            return true;
                        }
                    } catch (e) { }
                    return false;
                }

                function restoreHandler() {
                    var data = null;
                    if (storage) {
                        data = storage.load('zcode');
                    } else {
                        try {
                            if (typeof window !== 'undefined' && window.localStorage) {
                                data = window.localStorage.getItem('if:' + gameId + ':zcode:save');
                            }
                        } catch (e) { }
                    }
                    if (!data) {
                        return null;
                    }
                    try {
                        var parsed = JSON.parse(data);
                        if (parsed && parsed.format === 'zmachine-snapshot-1') {
                            return parsed;
                        }
                    } catch (e2) { }
                    return null;
                }

                function boot() {
                    loadStoryBytes(options, function (err, bytes) {
                        if (err) {
                            onOutput('Error loading Z-machine story: ' + err.message + '\n');
                            return;
                        }
                        try {
                            vm = new ZMachine(bytes, {
                                styleTags: true,
                                onOutput: onOutput,
                                onStatus: onStatus,
                                onError: function (e) {
                                    onOutput('\n[Z-machine error: ' + e.message + ']\n');
                                },
                                onSave: saveHandler,
                                onRestore: restoreHandler
                            });
                        } catch (e2) {
                            onOutput('Error starting Z-machine story: ' + e2.message + '\n');
                            return;
                        }
                        storyLoaded = true;
                        vm.start();
                        if (pendingInput !== null) {
                            var input = pendingInput;
                            pendingInput = null;
                            vm.sendInput(input);
                        }
                    });
                }

                function start() {
                    if (started) {
                        return;
                    }
                    started = true;
                    boot();
                }

                function sendInput(val) {
                    if (!storyLoaded) {
                        pendingInput = val;
                        return;
                    }
                    if (vm && vm.isWaitingForInput()) {
                        vm.sendInput(val);
                    }
                }

                return {
                    start: start,
                    sendInput: sendInput,
                    isRunning: function () { return !vm || !vm.isHalted(); },
                    isWaiting: function () { return vm && vm.isWaitingForInput() ? 'cmd' : null; }
                };
            }
        };
    }

    return {
        version: '1.0.0',
        ZMachine: ZMachine,
        createIFGame: createIFGame,
        decodeBase64: decodeBase64
    };
}));
