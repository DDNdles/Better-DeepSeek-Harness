import { createRequire as bdshCreateRequire } from 'node:module'; const require = bdshCreateRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __knownSymbol = (name2, symbol) => (symbol = Symbol[name2]) ? symbol : Symbol.for("Symbol." + name2), __typeError = (msg) => {
  throw TypeError(msg);
};
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: !0, configurable: !0, writable: !0, value }) : obj[key] = value;
var __name = (target, value) => __defProp(target, "name", { value, configurable: !0 });
var __decoratorStart = (base) => [, , , __create(base?.[__knownSymbol("metadata")] ?? null)], __decoratorStrings = ["class", "method", "getter", "setter", "accessor", "field", "value", "get", "set"], __expectFn = (fn) => fn !== void 0 && typeof fn != "function" ? __typeError("Function expected") : fn, __decoratorContext = (kind, name2, done, metadata, fns) => ({ kind: __decoratorStrings[kind], name: name2, metadata, addInitializer: (fn) => done._ ? __typeError("Already initialized") : fns.push(__expectFn(fn || null)) }), __decoratorMetadata = (array, target) => __defNormalProp(target, __knownSymbol("metadata"), array[3]), __runInitializers = (array, flags, self, value) => {
  for (var i = 0, fns = array[flags >> 1], n = fns && fns.length; i < n; i++) flags & 1 ? fns[i].call(self) : value = fns[i].call(self, value);
  return value;
}, __decorateElement = (array, flags, name2, decorators, target, extra) => {
  var fn, it, done, ctx, access, k = flags & 7, s = !!(flags & 8), p = !!(flags & 16), j = k > 3 ? array.length + 1 : k ? s ? 1 : 2 : 0, key = __decoratorStrings[k + 5], initializers = k > 3 && (array[j - 1] = []), extraInitializers = array[j] || (array[j] = []), desc = k && (!p && !s && (target = target.prototype), k < 5 && (k > 3 || !p) && __getOwnPropDesc(k < 4 ? target : { get [name2]() {
    return __privateGet(this, extra);
  }, set [name2](x) {
    return __privateSet(this, extra, x);
  } }, name2));
  k ? p && k < 4 && __name(extra, (k > 2 ? "set " : k > 1 ? "get " : "") + name2) : __name(target, name2);
  for (var i = decorators.length - 1; i >= 0; i--)
    ctx = __decoratorContext(k, name2, done = {}, array[3], extraInitializers), k && (ctx.static = s, ctx.private = p, access = ctx.access = { has: p ? (x) => __privateIn(target, x) : (x) => name2 in x }, k ^ 3 && (access.get = p ? (x) => (k ^ 1 ? __privateGet : __privateMethod)(x, target, k ^ 4 ? extra : desc.get) : (x) => x[name2]), k > 2 && (access.set = p ? (x, y) => __privateSet(x, target, y, k ^ 4 ? extra : desc.set) : (x, y) => x[name2] = y)), it = (0, decorators[i])(k ? k < 4 ? p ? extra : desc[key] : k > 4 ? void 0 : { get: desc.get, set: desc.set } : target, ctx), done._ = 1, k ^ 4 || it === void 0 ? __expectFn(it) && (k > 4 ? initializers.unshift(it) : k ? p ? extra = it : desc[key] = it : target = it) : typeof it != "object" || it === null ? __typeError("Object expected") : (__expectFn(fn = it.get) && (desc.get = fn), __expectFn(fn = it.set) && (desc.set = fn), __expectFn(fn = it.init) && initializers.unshift(fn));
  return k || __decoratorMetadata(array, target), desc && __defProp(target, name2, desc), p ? k ^ 4 ? extra : desc : target;
};
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg), __privateIn = (member, obj) => Object(obj) !== obj ? __typeError('Cannot use the "in" operator on this value') : member.has(obj), __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value), __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

// packages/modules/share/src/host/index.ts
import path2 from "node:path";
import Schema from "@deepseek-ai/schemastery";
import { resolveDshHome } from "@deepseek-ai/dsh-home-paths";

// packages/modules/share/src/core/types.ts
var SHARE_INSPECT_PATH = "/api/dsh-share/inspect", SHARE_INSPECT_ROUTE = SHARE_INSPECT_PATH.slice(1), SHARE_EXPORT_PATH = "/api/dsh-share/export", SHARE_EXPORT_ROUTE = SHARE_EXPORT_PATH.slice(1), SHARE_IMPORT_PATH = "/api/dsh-share/import", SHARE_IMPORT_ROUTE = SHARE_IMPORT_PATH.slice(1), DEFAULT_MAX_UPLOAD_BYTES = 512 * 1024 * 1024, DEFAULT_MAX_ENTRY_BYTES = 256 * 1024 * 1024, DEFAULT_MAX_TITLE_BYTES = 80, DEFAULT_COMPRESSION_LEVEL = 6, DEFAULT_SHARE_SETTINGS = {
  interceptNativeDownload: !0,
  defaultIncludeDescendants: !0,
  openAfterImport: !0,
  titleInFilename: !1
};

// packages/modules/share/src/host/command.ts
import { brandString } from "@deepseek-ai/dsh-brand";
function registerShareCommand(ctx, _settingsStore) {
  typeof ctx?.inject == "function" && ctx.inject(["commands"], (scope) => {
    let commands = scope?.commands ?? scope?.get?.("commands");
    !commands || typeof commands.register != "function" || scope.effect(
      () => commands.register({
        definitionId: brandString("dsh-share"),
        name: "share",
        description: "Export selected turns with a custom title or import a DSH session log ZIP",
        input: {
          hint: "[export | import]"
        },
        handler: async (invocation) => {
          let arg = (invocation?.rawInput ?? "").trim().toLowerCase();
          return arg === "" || arg === "export" ? {
            kind: "success",
            text: "Opened dsh-share export dialog."
          } : arg === "import" ? {
            kind: "success",
            text: "Opened dsh-share import dialog."
          } : {
            kind: "error",
            text: "Usage: /share [export | import]"
          };
        }
      }),
      "dsh-share: /share command"
    );
  });
}

// packages/modules/share/src/host/exporter.ts
import { SessionId } from "@deepseek-ai/dsh-session";

// node_modules/.pnpm/fflate@0.8.4/node_modules/fflate/esm/index.mjs
import { createRequire } from "module";
var require2 = createRequire("/"), _a, Worker, isMarkedAsUntransferable;
try {
  _a = require2("worker_threads"), Worker = _a.Worker, isMarkedAsUntransferable = _a.isMarkedAsUntransferable;
} catch {
}
var u8 = Uint8Array, u16 = Uint16Array, i32 = Int32Array, fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]), fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]), clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), freb = function(eb, start) {
  for (var b = new u16(31), i = 0; i < 31; ++i)
    b[i] = start += 1 << eb[i - 1];
  for (var r = new i32(b[30]), i = 1; i < 30; ++i)
    for (var j = b[i]; j < b[i + 1]; ++j)
      r[j] = j - b[i] << 5 | i;
  return { b, r };
}, _a = freb(fleb, 2), fl = _a.b, revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0), fd = _b.b, revfd = _b.r, rev = new u16(32768);
for (i = 0; i < 32768; ++i)
  x = (i & 43690) >> 1 | (i & 21845) << 1, x = (x & 52428) >> 2 | (x & 13107) << 2, x = (x & 61680) >> 4 | (x & 3855) << 4, rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
var x, i, hMap = (function(cd, mb, r) {
  for (var s = cd.length, i = 0, l = new u16(mb); i < s; ++i)
    cd[i] && ++l[cd[i] - 1];
  var le = new u16(mb);
  for (i = 1; i < mb; ++i)
    le[i] = le[i - 1] + l[i - 1] << 1;
  var co;
  if (r) {
    co = new u16(1 << mb);
    var rvb = 15 - mb;
    for (i = 0; i < s; ++i)
      if (cd[i])
        for (var sv = i << 4 | cd[i], r_1 = mb - cd[i], v = le[cd[i] - 1]++ << r_1, m = v | (1 << r_1) - 1; v <= m; ++v)
          co[rev[v] >> rvb] = sv;
  } else
    for (co = new u16(s), i = 0; i < s; ++i)
      cd[i] && (co[i] = rev[le[cd[i] - 1]++] >> 15 - cd[i]);
  return co;
}), flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i, fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i, flm = /* @__PURE__ */ hMap(flt, 9, 0), flrm = /* @__PURE__ */ hMap(flt, 9, 1), fdm = /* @__PURE__ */ hMap(fdt, 5, 0), fdrm = /* @__PURE__ */ hMap(fdt, 5, 1), max = function(a) {
  for (var m = a[0], i = 1; i < a.length; ++i)
    a[i] > m && (m = a[i]);
  return m;
}, bits = function(d, p, m) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
}, bits16 = function(d, p) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
}, shft = function(p) {
  return (p + 7) / 8 | 0;
}, slc = function(v, s, e) {
  return (s == null || s < 0) && (s = 0), (e == null || e > v.length) && (e = v.length), new u8(v.subarray(s, e));
};
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "invalid extra field",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data",
  // determined by unknown compression method
  "comment too long"
], err = function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  if (e.code = ind, Error.captureStackTrace && Error.captureStackTrace(e, err), !nt)
    throw e;
  return e;
}, inflt = function(dat, st, buf, dict) {
  var sl = dat.length, dl = dict ? dict.length : 0, tbts = sl * 8, noBuf = !buf, fst = st.i, resize = noBuf || fst != 2, final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
  if (!sl || final && !lm)
    return noBuf ? new u8(0) : buf.subarray(0, st.b || 0);
  noBuf && (buf = new u8(sl * 3));
  var cbuf = function(l2) {
    var bl = buf.length;
    if (l2 > bl) {
      var nbuf = new u8(Math.max(bl * 2, l2));
      nbuf.set(buf), buf = nbuf;
    }
  };
  do {
    if (!lm) {
      final = bits(dat, pos, 1);
      var type = bits(dat, pos + 1, 3);
      if (pos += 3, type)
        if (type == 1)
          lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
        else if (type == 2) {
          var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4, tl = hLit + bits(dat, pos + 5, 31) + 1;
          pos += 14;
          for (var ldt = new u8(tl), clt = new u8(19), i = 0; i < hcLen; ++i)
            clt[clim[i]] = bits(dat, pos + i * 3, 7);
          pos += hcLen * 3;
          for (var clb = max(clt), clbmsk = (1 << clb) - 1, clm = hMap(clt, clb, 1), i = 0; i < tl; ) {
            var r = clm[bits(dat, pos, clbmsk)];
            pos += r & 15;
            var s = r >> 4;
            if (s < 16)
              ldt[i++] = s;
            else {
              var c = 0, n = 0;
              for (s == 16 ? (n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i - 1]) : s == 17 ? (n = 3 + bits(dat, pos, 7), pos += 3) : s == 18 && (n = 11 + bits(dat, pos, 127), pos += 7); n--; )
                ldt[i++] = c;
            }
          }
          var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
          lbt = max(lt), dbt = max(dt), lm = hMap(lt, lbt, 1), dm = hMap(dt, dbt, 1);
        } else
          err(1);
      else {
        var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
        if (t > sl) {
          fst && err(0);
          break;
        }
        resize && cbuf(bt + l), buf.set(dat.subarray(s, Math.min(t, s + buf.length - bt)), bt), st.b = bt += l, st.p = pos = t * 8, st.f = final;
        continue;
      }
      if (pos > tbts) {
        fst && err(0);
        break;
      }
    }
    resize && cbuf(bt + 131072);
    for (var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1, lpos = pos; ; lpos = pos) {
      var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
      if (pos += c & 15, pos > tbts) {
        fst && err(0);
        break;
      }
      if (c || err(2), sym < 256)
        buf[bt++] = sym;
      else if (sym == 256) {
        lpos = pos, lm = null;
        break;
      } else {
        var add = sym - 254;
        if (sym > 264) {
          var i = sym - 257, b = fleb[i];
          add = bits(dat, pos, (1 << b) - 1) + fl[i], pos += b;
        }
        var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
        d || err(3), pos += d & 15;
        var dt = fd[dsym];
        if (dsym > 3) {
          var b = fdeb[dsym];
          dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
        }
        if (pos > tbts) {
          fst && err(0);
          break;
        }
        resize && cbuf(bt + 131072);
        var end = bt + add;
        if (bt < dt) {
          var shift = dl - dt, dend = Math.min(dt, end);
          for (shift + bt < 0 && err(3); bt < dend; ++bt)
            buf[bt] = dict[shift + bt];
        }
        for (; bt < end; ++bt)
          buf[bt] = buf[bt - dt];
      }
    }
    st.l = lm, st.p = lpos, st.b = bt, st.f = final, lm && (final = 1, st.m = lbt, st.d = dm, st.n = dbt);
  } while (!final && (resize || bt < buf.length));
  return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
}, wbits = function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v, d[o + 1] |= v >> 8;
}, wbits16 = function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v, d[o + 1] |= v >> 8, d[o + 2] |= v >> 16;
}, hTree = function(d, mb) {
  for (var t = [], i = 0; i < d.length; ++i)
    d[i] && t.push({ s: i, f: d[i] });
  var s = t.length, t2 = t.slice();
  if (s <= 1) {
    var c = s && t[0].s, v = new u8(c + 1);
    return v[c] = 1, { t: v, l: 1 };
  }
  t.sort(function(a, b) {
    return a.f - b.f;
  }), t.push({ s: -1, f: 25001 });
  var l = t[0], r = t[1], i0 = 0, i1 = 1, i2 = 2;
  for (t[0] = { s: -1, f: l.f + r.f, l, r }; i1 != s - 1; )
    l = t[t[i0].f < t[i2].f ? i0++ : i2++], r = t[i0 != i1 && t[i0].f < t[i2].f ? i0++ : i2++], t[i1++] = { s: -1, f: l.f + r.f, l, r };
  for (var maxSym = t2[0].s, i = 1; i < s; ++i)
    t2[i].s > maxSym && (maxSym = t2[i].s);
  var tr = new u16(maxSym + 1), mbt = ln(t[i1 - 1], tr, 0);
  if (mbt > mb) {
    var i = 0, dt = 0, lft = mbt - mb, cst = 1 << lft;
    for (t2.sort(function(a, b) {
      return tr[b.s] - tr[a.s] || a.f - b.f;
    }); i < s; ++i) {
      var i2_1 = t2[i].s;
      if (tr[i2_1] > mb)
        dt += cst - (1 << mbt - tr[i2_1]), tr[i2_1] = mb;
      else
        break;
    }
    for (dt >>= lft; dt > 0; ) {
      var i2_2 = t2[i].s;
      tr[i2_2] < mb ? dt -= 1 << mb - tr[i2_2]++ - 1 : ++i;
    }
    for (; i >= 0 && dt; --i) {
      var i2_3 = t2[i].s;
      tr[i2_3] == mb && (--tr[i2_3], ++dt);
    }
    mbt = mb;
  }
  return { t: new u8(tr), l: mbt };
}, ln = function(n, l, d) {
  return n.s == -1 ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1)) : l[n.s] = d;
}, lc = function(c) {
  for (var s = c.length; s && !c[--s]; )
    ;
  for (var cl = new u16(++s), cli = 0, cln = c[0], cls = 1, w = function(v) {
    cl[cli++] = v;
  }, i = 1; i <= s; ++i)
    if (c[i] == cln && i != s)
      ++cls;
    else {
      if (!cln && cls > 2) {
        for (; cls > 138; cls -= 138)
          w(32754);
        cls > 2 && (w(cls > 10 ? cls - 11 << 5 | 28690 : cls - 3 << 5 | 12305), cls = 0);
      } else if (cls > 3) {
        for (w(cln), --cls; cls > 6; cls -= 6)
          w(8304);
        cls > 2 && (w(cls - 3 << 5 | 8208), cls = 0);
      }
      for (; cls--; )
        w(cln);
      cls = 1, cln = c[i];
    }
  return { c: cl.subarray(0, cli), n: s };
}, clen = function(cf, cl) {
  for (var l = 0, i = 0; i < cl.length; ++i)
    l += cf[i] * cl[i];
  return l;
}, wfblk = function(out, pos, dat) {
  var s = dat.length, o = shft(pos + 2);
  out[o] = s, out[o + 1] = s >> 8, out[o + 2] = out[o] ^ 255, out[o + 3] = out[o + 1] ^ 255;
  for (var i = 0; i < s; ++i)
    out[o + i + 4] = dat[i];
  return (o + 4 + s) * 8;
}, wblk = function(dat, out, final, syms, lf, df, eb, li, bs, bl, p) {
  wbits(out, p++, final), ++lf[256];
  for (var _a3 = hTree(lf, 15), dlt = _a3.t, mlb = _a3.l, _b2 = hTree(df, 15), ddt = _b2.t, mdb = _b2.l, _c = lc(dlt), lclt = _c.c, nlc = _c.n, _d = lc(ddt), lcdt = _d.c, ndc = _d.n, lcfreq = new u16(19), i = 0; i < lclt.length; ++i)
    ++lcfreq[lclt[i] & 31];
  for (var i = 0; i < lcdt.length; ++i)
    ++lcfreq[lcdt[i] & 31];
  for (var _e = hTree(lcfreq, 7), lct = _e.t, mlcb = _e.l, nlcc = 19; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc)
    ;
  var flen = bl + 5 << 3, ftlen = clen(lf, flt) + clen(df, fdt) + eb, dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + 2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18];
  if (bs >= 0 && flen <= ftlen && flen <= dtlen)
    return wfblk(out, p, dat.subarray(bs, bs + bl));
  var lm, ll, dm, dl;
  if (wbits(out, p, 1 + (dtlen < ftlen)), p += 2, dtlen < ftlen) {
    lm = hMap(dlt, mlb, 0), ll = dlt, dm = hMap(ddt, mdb, 0), dl = ddt;
    var llm = hMap(lct, mlcb, 0);
    wbits(out, p, nlc - 257), wbits(out, p + 5, ndc - 1), wbits(out, p + 10, nlcc - 4), p += 14;
    for (var i = 0; i < nlcc; ++i)
      wbits(out, p + 3 * i, lct[clim[i]]);
    p += 3 * nlcc;
    for (var lcts = [lclt, lcdt], it = 0; it < 2; ++it)
      for (var clct = lcts[it], i = 0; i < clct.length; ++i) {
        var len = clct[i] & 31;
        wbits(out, p, llm[len]), p += lct[len], len > 15 && (wbits(out, p, clct[i] >> 5 & 127), p += clct[i] >> 12);
      }
  } else
    lm = flm, ll = flt, dm = fdm, dl = fdt;
  for (var i = 0; i < li; ++i) {
    var sym = syms[i];
    if (sym > 255) {
      var len = sym >> 18 & 31;
      wbits16(out, p, lm[len + 257]), p += ll[len + 257], len > 7 && (wbits(out, p, sym >> 23 & 31), p += fleb[len]);
      var dst = sym & 31;
      wbits16(out, p, dm[dst]), p += dl[dst], dst > 3 && (wbits16(out, p, sym >> 5 & 8191), p += fdeb[dst]);
    } else
      wbits16(out, p, lm[sym]), p += ll[sym];
  }
  return wbits16(out, p, lm[256]), p + ll[256];
}, deo = /* @__PURE__ */ new i32([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]), et = /* @__PURE__ */ new u8(0), dflt = function(dat, lvl, plvl, pre, post, st) {
  var s = st.z == null ? dat.length : st.z, o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7e3)) + post), w = o.subarray(pre, o.length - post), lst = st.l, pos = (st.r || 0) & 7, wi = st.w || 0;
  if (lvl) {
    pos && (w[0] = st.r >> 3);
    for (var opt = deo[lvl - 1], n = opt >> 13, c = opt & 8191, msk_1 = (1 << plvl) - 1, prev = st.p || new u16(32768), head = st.h || new u16(msk_1 + 1), bs1_1 = Math.ceil(plvl / 3), bs2_1 = 2 * bs1_1, hsh = function(i2) {
      return (dat[i2] ^ dat[i2 + 1] << bs1_1 ^ dat[i2 + 2] << bs2_1) & msk_1;
    }, syms = new i32(25e3), lf = new u16(288), df = new u16(32), lc_1 = 0, eb = 0, i = st.i || 0, li = 0, bs = wi; i + 2 < s; ++i) {
      var hv = hsh(i), imod = i & 32767, pimod = head[hv];
      if (prev[imod] = pimod, head[hv] = imod, wi <= i) {
        var rem = s - i;
        if ((lc_1 > 7e3 || li > 24576) && (rem > 423 || !lst)) {
          pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i - bs, pos), li = lc_1 = eb = 0, bs = i;
          for (var j = 0; j < 286; ++j)
            lf[j] = 0;
          for (var j = 0; j < 30; ++j)
            df[j] = 0;
        }
        var l = 2, d = 0, ch_1 = c, dif = imod - pimod & 32767;
        if (rem > 2 && hv == hsh(i - dif))
          for (var maxn = Math.min(n, rem) - 1, maxd = Math.min(32767, i), ml = Math.min(258, rem); dif <= maxd && --ch_1 && imod != pimod; ) {
            if (dat[i + l] == dat[i + l - dif]) {
              for (var nl = 0; nl < ml && dat[i + nl] == dat[i + nl - dif]; ++nl)
                ;
              if (nl > l) {
                if (l = nl, d = dif, nl > maxn)
                  break;
                for (var mmd = Math.min(dif, nl - 2), md = 0, j = 0; j < mmd; ++j) {
                  var ti = i - dif + j & 32767, pti = prev[ti], cd = ti - pti & 32767;
                  cd > md && (md = cd, pimod = ti);
                }
              }
            }
            imod = pimod, pimod = prev[imod], dif += imod - pimod & 32767;
          }
        if (d) {
          syms[li++] = 268435456 | revfl[l] << 18 | revfd[d];
          var lin = revfl[l] & 31, din = revfd[d] & 31;
          eb += fleb[lin] + fdeb[din], ++lf[257 + lin], ++df[din], wi = i + l, ++lc_1;
        } else
          syms[li++] = dat[i], ++lf[dat[i]];
      }
    }
    for (i = Math.max(i, wi); i < s; ++i)
      syms[li++] = dat[i], ++lf[dat[i]];
    pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i - bs, pos), lst || (st.r = pos & 7 | w[pos / 8 | 0] << 3, pos -= 7, st.h = head, st.p = prev, st.i = i);
  } else {
    for (var z = Math.max(s, wi + lst), i = wi; i < z; i += 65535) {
      var e = i + 65535;
      e >= s && (w[pos / 8 | 0] = lst, e = s), pos = wfblk(w, pos + 1, dat.subarray(i, e));
    }
    st.i = s;
  }
  return slc(o, 0, pre + shft(pos) + post);
}, crct = /* @__PURE__ */ (function() {
  for (var t = new Int32Array(256), i = 0; i < 256; ++i) {
    for (var c = i, k = 9; --k; )
      c = (c & 1 && -306674912) ^ c >>> 1;
    t[i] = c;
  }
  return t;
})(), crc = function() {
  var c = -1;
  return {
    p: function(d) {
      for (var cr = c, i = 0; i < d.length; ++i)
        cr = crct[cr & 255 ^ d[i]] ^ cr >>> 8;
      c = cr;
    },
    d: function() {
      return ~c;
    }
  };
};
var dopt = function(dat, opt, pre, post, st) {
  if (!st && (st = { l: 1 }, opt.dictionary)) {
    var dict = opt.dictionary.subarray(-32768), newDat = new u8(dict.length + dat.length);
    newDat.set(dict), newDat.set(dat, dict.length), dat = newDat, st.w = dict.length;
  }
  return dflt(dat, opt.level == null ? 6 : opt.level, opt.mem == null ? st.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : 20 : 12 + opt.mem, pre, post, st);
}, mrg = function(a, b) {
  var o = {};
  for (var k in a)
    o[k] = a[k];
  for (var k in b)
    o[k] = b[k];
  return o;
};
var b2 = function(d, b) {
  return d[b] | d[b + 1] << 8;
}, b4 = function(d, b) {
  return (d[b] | d[b + 1] << 8 | d[b + 2] << 16 | d[b + 3] << 24) >>> 0;
}, b8 = function(d, b) {
  return b4(d, b) + b4(d, b + 4) * 4294967296;
}, wbytes = function(d, b, v) {
  for (; v; ++b)
    d[b] = v, v >>>= 8;
}, wbytes8 = function(d, b, v) {
  for (; v; ++b)
    v -= d[b] = v % 256, v /= 256;
};
var Deflate = /* @__PURE__ */ (function() {
  function Deflate2(opts, cb) {
    if (typeof opts == "function" && (cb = opts, opts = {}), this.ondata = cb, this.o = opts || {}, this.s = { l: 0, z: 0 }, this.b = new u8(98304), this.o.dictionary) {
      var dict = this.o.dictionary.subarray(-32768);
      this.b.set(dict), this.s.z = this.s.w = dict.length;
    }
  }
  return Deflate2.prototype.p = function(c, f) {
    this.ondata(dopt(c, this.o, 0, 0, this.s), f);
  }, Deflate2.prototype.push = function(chunk, final) {
    this.ondata || err(5), this.s.l && err(4);
    var endLen = chunk.length + this.s.z;
    if (endLen > this.b.length) {
      if (endLen > 2 * this.b.length - 32768) {
        var newBuf = new u8(endLen & -32768);
        newBuf.set(this.b.subarray(0, this.s.z)), this.b = newBuf;
      }
      var split = this.b.length - this.s.z;
      this.b.set(chunk.subarray(0, split), this.s.z), this.s.z = this.b.length, this.p(this.b, !1), this.b.set(this.b.subarray(-32768)), this.b.set(chunk.subarray(split), 32768), this.s.z = chunk.length - split + 32768, this.s.i = 32766, this.s.w = 32768;
    } else
      this.b.set(chunk, this.s.z), this.s.z += chunk.length;
    this.s.l = final & 1, (this.s.z > this.s.w + 8191 || final) && (this.p(this.b, final || !1), this.s.w = this.s.i, this.s.i -= 2), final && (this.s = this.o = { l: 1 }, this.b = et);
  }, Deflate2.prototype.flush = function(sync) {
    if (this.ondata || err(5), this.s.l && err(4), this.p(this.b, !1), this.s.w = this.s.i, this.s.i -= 2, sync) {
      var c = new u8(6);
      c[0] = this.s.r >> 3;
      var ep = wfblk(c, (this.s.r & 7) + 1, et);
      this.s.r = 0, this.ondata(c.subarray(0, ep >> 3), !1);
    }
  }, Deflate2;
})();
function inflateSync(data, opts) {
  return inflt(data, { i: 2 }, opts && opts.out, opts && opts.dictionary);
}
var te = typeof TextEncoder < "u" && /* @__PURE__ */ new TextEncoder(), td = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), tds = 0;
try {
  td.decode(et, { stream: !0 }), tds = 1;
} catch {
}
var dutf8 = function(d) {
  for (var r = "", i = 0; ; ) {
    var c = d[i++], eb = (c > 127) + (c > 223) + (c > 239);
    if (i + eb > d.length)
      return { s: r, r: slc(d, i - 1) };
    eb ? eb == 3 ? (c = ((c & 15) << 18 | (d[i++] & 63) << 12 | (d[i++] & 63) << 6 | d[i++] & 63) - 65536, r += String.fromCharCode(55296 | c >> 10, 56320 | c & 1023)) : eb & 1 ? r += String.fromCharCode((c & 31) << 6 | d[i++] & 63) : r += String.fromCharCode((c & 15) << 12 | (d[i++] & 63) << 6 | d[i++] & 63) : r += String.fromCharCode(c);
  }
};
function strToU8(str, latin1) {
  if (latin1) {
    for (var ar_1 = new u8(str.length), i = 0; i < str.length; ++i)
      ar_1[i] = str.charCodeAt(i);
    return ar_1;
  }
  if (te)
    return te.encode(str);
  for (var l = str.length, ar = new u8(str.length + (str.length >> 1)), ai = 0, w = function(v) {
    ar[ai++] = v;
  }, i = 0; i < l; ++i) {
    if (ai + 5 > ar.length) {
      var n = new u8(ai + 8 + (l - i << 1));
      n.set(ar), ar = n;
    }
    var c = str.charCodeAt(i);
    c < 128 || latin1 ? w(c) : c < 2048 ? (w(192 | c >> 6), w(128 | c & 63)) : c > 55295 && c < 57344 ? (c = 65536 + ((c & 1023) << 10) | str.charCodeAt(++i) & 1023, w(240 | c >> 18), w(128 | c >> 12 & 63), w(128 | c >> 6 & 63), w(128 | c & 63)) : (w(224 | c >> 12), w(128 | c >> 6 & 63), w(128 | c & 63));
  }
  return slc(ar, 0, ai);
}
function strFromU8(dat, latin1) {
  if (latin1) {
    for (var r = "", i = 0; i < dat.length; i += 16384)
      r += String.fromCharCode.apply(null, dat.subarray(i, i + 16384));
    return r;
  } else {
    if (td)
      return td.decode(dat);
    var _a3 = dutf8(dat), s = _a3.s, r = _a3.r;
    return r.length && err(8), s;
  }
}
var dbf = function(l) {
  return l == 1 ? 3 : l < 6 ? 2 : l == 9 ? 1 : 0;
}, slzh = function(d, b) {
  return b + 30 + b2(d, b + 26) + b2(d, b + 28);
}, dzs = function(d, u, c) {
  return u ? strFromU8(d) : c ? c(d) : strFromU8(d, !0);
}, rzd = function(e) {
  return new Date((e >> 25) + 1980, (e >> 21 & 15) - 1, e >> 16 & 31, e >> 11 & 31, e >> 5 & 63, (e & 31) << 1);
}, zh = function(d, b, c) {
  var fnl = b2(d, b + 28), efl = b2(d, b + 30), fn = dzs(d.subarray(b + 46, b + 46 + fnl), b2(d, b + 8) & 2048, c), es = b + 46 + fnl, _a3 = z64hs(d, es, efl, b4(d, b + 20), b4(d, b + 24), b4(d, b + 42)), sc = _a3[0], su = _a3[1], off = _a3[2];
  return [b2(d, b + 10), rzd(b4(d, b + 12)), sc, su, fn, es + efl + b2(d, b + 32), b4(d, b + 38), off];
}, z64hs = function(d, b, l, sc, su, off) {
  var nsc = sc == 4294967295, nsu = su == 4294967295, noff = off == 4294967295, e = b + l, nf = nsc + nsu + noff;
  if (nf) {
    for (; b + 4 < e; b += 4 + b2(d, b + 2))
      if (b2(d, b) == 1)
        return [
          nsc ? b8(d, b + 4 + 8 * nsu) : sc,
          nsu ? b8(d, b + 4) : su,
          noff ? b8(d, b + 4 + 8 * (nsu + nsc)) : off,
          1
        ];
  }
  return [sc, su, off, 0];
}, exfl = function(ex) {
  var le = 0;
  if (ex)
    for (var k in ex) {
      var l = ex[k].length;
      le += l + 4;
    }
  return le > 65535 && err(9), le;
}, z64es = function(su, sc, lh) {
  return Math.max(su, sc, lh) > 4294967295 ? lh < 0 ? 20 : 28 : 0;
}, wzh = function(d, b, f, fn, u, c, ce, co) {
  var fl2 = fn.length, col = co && co.length, ex = f.extra, su = f.size;
  ex && ex[1] && err(9), wbytes(d, b, ce >= 0 ? 33639248 : 67324752), b += 4, ce >= 0 && (d[b++] = 20, d[b++] = f.os), d[b] = 20, b += 2, d[b++] = f.flag << 1 | (c < 0 && 8), d[b++] = u && 8, d[b++] = f.compression, d[b++] = f.compression >> 8;
  var dt = new Date(f.mtime == null ? Date.now() : f.mtime), y = dt.getFullYear() - 1980;
  if ((y < 0 || y > 119) && err(10), wbytes(d, b, y << 25 | dt.getMonth() + 1 << 21 | dt.getDate() << 16 | dt.getHours() << 11 | dt.getMinutes() << 5 | dt.getSeconds() >> 1), b += 4, c >= 0) {
    var z64s = z64es(su, c, ce);
    if (z64s) {
      var z64e = new u8(z64s - 4);
      ex = mrg(ex || {}, { 1: z64e }), wbytes8(z64e, 0, su), wbytes8(z64e, 8, c), ce >= 0 && (wbytes8(z64e, 16, ce), ce = 4294967295), su = c = 4294967295;
    }
    wbytes(d, b, f.crc), wbytes(d, b + 4, c), wbytes(d, b + 8, su);
  }
  wbytes(d, b + 12, fl2), wbytes(d, b + 14, exfl(ex)), b += 16, ce >= 0 && (wbytes(d, b, col), wbytes(d, b + 6, f.attrs), wbytes(d, b + 10, ce), b += 14), d.set(fn, b), b += fl2;
  for (var k in ex) {
    var exf = ex[k], l = exf.length;
    wbytes(d, b, +k), wbytes(d, b + 2, l), d.set(exf, b + 4), b += 4 + l;
  }
  return col && (d.set(co, b), b += col), b;
}, zfl = function(c, e) {
  return c > 65535 || e > 4294967295 ? 98 : 22;
}, wzf = function(o, b, p, c, d, e) {
  (c > 65535 || e > 4294967295) && (wbytes(o, b, 101075792), o[b + 4] = 44, o[b + 12] = o[b + 14] = 45, wbytes8(o, b + 24, c), wbytes8(o, b + 32, c), wbytes8(o, b + 40, d), wbytes8(o, b + 48, e), wbytes(o, b + 56, 117853008), wbytes8(o, b + 64, b + p), o[b + 72] = 1, c = 65535, d = e = 4294967295, b += 76), wbytes(o, b, 101010256), wbytes(o, b + 8, c), wbytes(o, b + 10, c), wbytes(o, b + 12, d), wbytes(o, b + 16, e);
}, ZipPassThrough = /* @__PURE__ */ (function() {
  function ZipPassThrough2(filename) {
    this.filename = filename, this.c = crc(), this.size = 0, this.compression = 0;
  }
  return ZipPassThrough2.prototype.process = function(chunk, final) {
    this.ondata(null, chunk, final);
  }, ZipPassThrough2.prototype.push = function(chunk, final) {
    this.ondata || err(5), this.c.p(chunk), this.size += chunk.length, final && (this.crc = this.c.d()), this.process(chunk, final || !1);
  }, ZipPassThrough2;
})();
var ZipDeflate = /* @__PURE__ */ (function() {
  function ZipDeflate2(filename, opts) {
    var _this = this;
    opts || (opts = {}), ZipPassThrough.call(this, filename), this.d = new Deflate(opts, function(dat, final) {
      _this.ondata(null, dat, final);
    }), this.compression = 8, this.flag = dbf(opts.level);
  }
  return ZipDeflate2.prototype.process = function(chunk, final) {
    try {
      this.d.push(chunk, final);
    } catch (e) {
      this.ondata(e, null, null);
    }
  }, ZipDeflate2.prototype.push = function(chunk, final) {
    ZipPassThrough.prototype.push.call(this, chunk, final);
  }, ZipDeflate2;
})();
var Zip = /* @__PURE__ */ (function() {
  function Zip2(cb) {
    this.ondata = cb, this.u = [], this.d = 1;
  }
  return Zip2.prototype.add = function(file) {
    var _this = this;
    this.ondata || err(5);
    try {
      this.d & 2 && err(4 + (this.d & 1) * 8);
      var f = strToU8(file.filename), fl_1 = f.length, com = file.comment, o = com && strToU8(com), ol = o ? o.length : 0, u = fl_1 != file.filename.length || o && com.length != ol, hl_1 = fl_1 + exfl(file.extra) + 30;
      fl_1 > 65535 && err(11), ol > 65535 && err(15);
      var header = new u8(hl_1);
      wzh(header, 0, file, f, u, -1, -1);
      var chks_1 = [header], pAll_1 = function() {
        for (var _i = 0, chks_2 = chks_1; _i < chks_2.length; _i++) {
          var chk = chks_2[_i];
          _this.ondata(null, chk, !1);
        }
        chks_1 = [];
      }, tr_1 = this.d;
      this.d = 0;
      var ind_1 = this.u.length, uf_1 = mrg(file, {
        f,
        u,
        o,
        t: function() {
          file.terminate && file.terminate();
        },
        r: function() {
          if (pAll_1(), tr_1) {
            var nxt = _this.u[ind_1 + 1];
            nxt ? mt(nxt.r) : _this.d = 1;
          }
          tr_1 = 1;
        }
      }), cl_1 = 0;
      file.ondata = function(err2, dat, final) {
        if (err2)
          _this.ondata(err2, dat, final), _this.terminate();
        else if (cl_1 += dat.length, chks_1.push(dat), final) {
          var z64 = Math.max(cl_1, file.size) > 4294967295, dd = new u8(z64 ? 24 : 16);
          wbytes(dd, 0, 134695760), wbytes(dd, 4, file.crc), wbytes8(dd, 8, cl_1), wbytes8(dd, z64 ? 16 : 12, file.size), chks_1.push(dd), uf_1.c = cl_1, uf_1.b = hl_1 + cl_1 + dd.length, uf_1.crc = file.crc, uf_1.size = file.size, tr_1 && uf_1.r(), tr_1 = 1;
        } else tr_1 && pAll_1();
      }, this.u.push(uf_1);
    } catch (e) {
      this.ondata(e, null, null);
    }
  }, Zip2.prototype.end = function() {
    var _this = this;
    if (this.d & 2) {
      this.ondata(err(4 + (this.d & 1) * 8, 0, 1), null, null);
      return;
    }
    this.d ? this.e() : this.u.push({
      r: function() {
        _this.d & 1 && (_this.u.splice(-1, 1), _this.e());
      },
      t: function() {
      }
    }), this.d = 3;
  }, Zip2.prototype.e = function() {
    for (var bt = 0, l = 0, tl = 0, p = 0, _i = 0, _a3 = this.u; _i < _a3.length; _i++) {
      var f = _a3[_i];
      tl += 46 + f.f.length + exfl(f.extra) + z64es(f.size, f.c, p) + (f.o ? f.o.length : 0), p += f.b;
    }
    for (var out = new u8(tl + zfl(this.u.length, p)), _b2 = 0, _c = this.u; _b2 < _c.length; _b2++) {
      var f = _c[_b2];
      bt = wzh(out, bt, f, f.f, f.u, f.c, l, f.o), l += f.b;
    }
    wzf(out, bt, p, this.u.length, tl, l), this.ondata(null, out, !0), this.d = 2;
  }, Zip2.prototype.terminate = function() {
    for (var _i = 0, _a3 = this.u; _i < _a3.length; _i++) {
      var f = _a3[_i];
      f.t();
    }
    this.d = 2;
  }, Zip2;
})();
var mt = typeof queueMicrotask == "function" ? queueMicrotask : typeof setTimeout == "function" ? setTimeout : function(fn) {
  fn();
};
function unzipSync(data, opts) {
  for (var files = /* @__PURE__ */ Object.create(null), l = data.length, e = l - 22; b4(data, e) != 101010256; --e)
    (e < 0 || l - e > 65558) && err(13);
  var c = b2(data, e + 8), o = b4(data, e + 16);
  if (b4(data, e - 20) == 117853008) {
    var ze = b8(data, e - 12);
    b4(data, ze) == 101075792 && (c = b4(data, ze + 32), o = b8(data, ze + 48));
  }
  if (!c)
    return files;
  for (var fltr = opts && opts.filter, fnd = opts && opts.filenameDecoder, i = 0; i < c; ++i) {
    var _a3 = zh(data, o, fnd), c_1 = _a3[0], mtm = _a3[1], sc = _a3[2], su = _a3[3], fn = _a3[4], no = _a3[5], ea = _a3[6], off = _a3[7], b = slzh(data, off);
    o = no, (o > l || b + sc > l || c_1 == 8 && su > sc * 1032) && err(13), (!fltr || fltr({
      name: fn,
      compression: c_1,
      mtime: mtm,
      attrs: ea,
      size: sc,
      originalSize: su
    })) && (c_1 ? c_1 == 8 ? files[fn] = inflateSync(data.subarray(b, b + sc), { out: new u8(su) }) : err(14, "unknown compression type " + c_1) : files[fn] = slc(data, b, b + sc));
  }
  return files;
}

// packages/modules/share/src/core/attachments.ts
var MEDIA_TYPE_EXTENSIONS = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif"
}, EXTENSION_MEDIA_TYPES = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif"
};
function isRecord(value) {
  return typeof value == "object" && value !== null && !Array.isArray(value);
}
function mediaEntryPath(ref) {
  let ext = MEDIA_TYPE_EXTENSIONS[ref.mediaType] ?? "png";
  return `media/${String(ref.attachmentId)}.${ext}`;
}
function fileEntryPath(ref) {
  let digest = String(ref.attachmentId).replace(/^sha256:/u, ""), safe = ref.name.replace(/[\\/\u0000-\u001f\u007f]/gu, "_"), safeName = safe === "." || safe === ".." || safe === "" ? "file" : safe;
  return `files/${digest.slice(0, 2)}/${digest}/${safeName}`;
}
function parseMediaEntryPath(entryPath) {
  let normalized = entryPath.replaceAll("\\", "/").replace(/^\.\//, "");
  if (!normalized.startsWith("media/")) return null;
  let filename = normalized.slice(6);
  if (!filename || filename.includes("/")) return null;
  let dot = filename.lastIndexOf(".");
  if (dot <= 0 || dot >= filename.length - 1) return null;
  let attachmentId = filename.slice(0, dot), ext = filename.slice(dot + 1).toLowerCase(), mediaType = EXTENSION_MEDIA_TYPES[ext];
  return mediaType ? { attachmentId, mediaType, ext } : null;
}
function parseFileEntryPath(entryPath) {
  let normalized = entryPath.replaceAll("\\", "/").replace(/^\.\//, "");
  if (!normalized.startsWith("files/")) return null;
  let parts = normalized.split("/");
  if (parts.length < 4) return null;
  let digest = parts[2] ?? "", name2 = parts.slice(3).join("/");
  if (!digest || !name2) return null;
  let attachmentId = digest.startsWith("sha256:") ? digest : `sha256:${digest}`;
  return { digest, attachmentId, name: name2 };
}
function collectFromContentArray(content, images, files) {
  if (Array.isArray(content)) {
    for (let block of content)
      if (isRecord(block)) {
        if (block.type === "image" && isRecord(block.attachment)) {
          let ref = block.attachment;
          typeof ref.attachmentId == "string" && ref.attachmentId.length > 0 && images.set(ref.attachmentId, ref);
        } else if (block.type === "file" && isRecord(block.attachment)) {
          let ref = block.attachment;
          typeof ref.attachmentId == "string" && ref.attachmentId.length > 0 && typeof ref.name == "string" && files.set(`${ref.attachmentId}\0${ref.name}`, ref);
        }
      }
  }
}
function collectEventAttachmentRefs(event, images, files) {
  let data = event.data;
  if (!isRecord(data)) return;
  switch (event.type) {
    case "user/message":
    case "tool/ptc-dispatch":
      collectFromContentArray(data.content, images, files);
      return;
    case "system/message":
    case "developer/message":
    case "tool/result":
    case "team/message/queued":
      isRecord(data.message) && collectFromContentArray(data.message.content, images, files);
      return;
    case "agent/inbox/spliced": {
      let inserted = data.inserted;
      if (Array.isArray(inserted))
        for (let msg of inserted)
          isRecord(msg) && collectFromContentArray(msg.content, images, files);
      return;
    }
    case "compaction/summary":
      collectFromContentArray(data.summary, images, files), collectFromContentArray(data.rawOutput, images, files);
      return;
    case "assistant/message":
      isRecord(data.message) && collectFromContentArray(data.message.content, images, files);
      break;
    case "assistant/attempt":
      break;
    default:
      return;
  }
  let stream = data.stream;
  if (Array.isArray(stream))
    for (let record of stream)
      isRecord(record) && record.type === "chunk" && isRecord(record.chunk) && record.chunk.type === "block-end" && collectFromContentArray([record.chunk.block], images, files);
}
function collectEventsAttachmentRefs(events) {
  let images = /* @__PURE__ */ new Map(), files = /* @__PURE__ */ new Map();
  for (let event of events)
    collectEventAttachmentRefs(event, images, files);
  return { images, files };
}
function rewriteContentArray(content, imageMap, fileMap) {
  if (!Array.isArray(content)) return content;
  let changed = !1, next = content.map((block) => {
    if (!isRecord(block)) return block;
    if (block.type === "image" && isRecord(block.attachment)) {
      let oldRef = block.attachment, mapped = typeof oldRef.attachmentId == "string" ? imageMap.get(oldRef.attachmentId) : void 0;
      if (!mapped) return block;
      changed = !0;
      let merged = { ...mapped };
      return oldRef.name !== void 0 && merged.name === void 0 && (merged.name = oldRef.name), oldRef.originalDimensions !== void 0 && merged.originalDimensions === void 0 && (merged.originalDimensions = oldRef.originalDimensions), { ...block, attachment: merged };
    }
    if (block.type === "file" && isRecord(block.attachment)) {
      let oldRef = block.attachment, keyExact = `${String(oldRef.attachmentId)}\0${String(oldRef.name ?? "")}`, mapped = fileMap.get(keyExact) ?? fileMap.get(String(oldRef.attachmentId));
      return mapped ? (changed = !0, { ...block, attachment: { ...mapped, name: oldRef.name ?? mapped.name } }) : block;
    }
    return block;
  });
  return changed ? next : content;
}
function rewriteEventsAttachmentRefs(events, imageMap, fileMap) {
  return imageMap.size === 0 && fileMap.size === 0 ? events.map((e) => structuredClone(e)) : events.map((event) => {
    let clone = structuredClone(event), data = clone.data;
    if (!isRecord(data)) return clone;
    switch (clone.type) {
      case "user/message":
      case "tool/ptc-dispatch":
        return data.content = rewriteContentArray(data.content, imageMap, fileMap), clone;
      case "system/message":
      case "developer/message":
      case "tool/result":
      case "team/message/queued":
        return isRecord(data.message) && (data.message.content = rewriteContentArray(data.message.content, imageMap, fileMap)), clone;
      case "agent/inbox/spliced":
        if (Array.isArray(data.inserted))
          for (let msg of data.inserted)
            isRecord(msg) && (msg.content = rewriteContentArray(msg.content, imageMap, fileMap));
        return clone;
      case "compaction/summary":
        return data.summary = rewriteContentArray(data.summary, imageMap, fileMap), data.rawOutput = rewriteContentArray(data.rawOutput, imageMap, fileMap), clone;
      case "assistant/message":
        isRecord(data.message) && (data.message.content = rewriteContentArray(data.message.content, imageMap, fileMap));
        break;
      case "assistant/attempt":
        break;
      default:
        return clone;
    }
    if (Array.isArray(data.stream)) {
      for (let record of data.stream)
        if (isRecord(record) && record.type === "chunk" && isRecord(record.chunk) && record.chunk.type === "block-end") {
          let rewritten = rewriteContentArray([record.chunk.block], imageMap, fileMap);
          Array.isArray(rewritten) && rewritten.length > 0 && (record.chunk.block = rewritten[0]);
        }
    }
    return clone;
  });
}
function remapSessionIdsInValue(value, sessionIdMap) {
  if (sessionIdMap.size === 0 || value === null || value === void 0) return value;
  if (typeof value == "string") {
    let exact = sessionIdMap.get(value);
    if (exact !== void 0) return exact;
    let updated = value;
    for (let [oldId, newId] of sessionIdMap)
      oldId.length >= 8 && updated.includes(oldId) && (updated = updated.replaceAll(oldId, newId));
    return updated;
  }
  if (Array.isArray(value))
    return value.map((item) => remapSessionIdsInValue(item, sessionIdMap));
  if (typeof value == "object") {
    let out = {};
    for (let [k, v] of Object.entries(value))
      out[k] = remapSessionIdsInValue(v, sessionIdMap);
    return out;
  }
  return value;
}
function eventsMentionSessionId(events, candidateId) {
  if (!candidateId) return !1;
  for (let event of events)
    if (JSON.stringify(event.data).includes(candidateId)) return !0;
  return !1;
}

// packages/modules/share/src/core/jsonl.ts
var SESSION_FORMAT_VERSION = 4, SESSION_LOG_FILENAME = `session.v${SESSION_FORMAT_VERSION}.jsonl`, SessionLogParseError = class extends Error {
  constructor(message) {
    super(message), this.name = "SessionLogParseError";
  }
};
function isRecord2(value) {
  return typeof value == "object" && value !== null && !Array.isArray(value);
}
function normalizeTitle(raw, maxBytes = DEFAULT_MAX_TITLE_BYTES) {
  let collapsed = raw.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
  if (!collapsed) return null;
  let encoder2 = new TextEncoder();
  if (encoder2.encode(collapsed).byteLength <= maxBytes) return collapsed;
  let out = "", used = 0;
  for (let ch of collapsed) {
    let size = encoder2.encode(ch).byteLength;
    if (used + size > maxBytes) break;
    out += ch, used += size;
  }
  let trimmed = out.trim();
  return trimmed.length > 0 ? trimmed : null;
}
function parseSessionJsonl(text) {
  let rawLines = (text.charCodeAt(0) === 65279 ? text.slice(1) : text).split(/\r?\n/), header, events = [];
  for (let i = 0; i < rawLines.length; i++) {
    let line = rawLines[i]?.trim();
    if (!line) continue;
    let parsed;
    try {
      parsed = JSON.parse(line);
    } catch (error) {
      throw new SessionLogParseError(
        `Invalid JSON at line ${i + 1}: ${error instanceof Error ? error.message : String(error)}`
      );
    }
    if (!isRecord2(parsed))
      throw new SessionLogParseError(`Expected JSON object at line ${i + 1}`);
    if (header === void 0) {
      if (parsed.type !== "session")
        throw new SessionLogParseError(`First non-empty line must be a session header (type: "session"), got "${String(parsed.type)}"`);
      let version = parsed.version, id = parsed.id, createdAt = parsed.createdAt;
      if (typeof version != "number" || !Number.isInteger(version) || version < 1)
        throw new SessionLogParseError(`Invalid session header version: ${String(version)}`);
      if (typeof id != "string" || id.trim().length === 0)
        throw new SessionLogParseError("Session header is missing a valid id");
      if (typeof createdAt != "number" || !Number.isFinite(createdAt))
        throw new SessionLogParseError("Session header is missing a valid createdAt timestamp");
      header = {
        type: "session",
        version,
        id,
        createdAt: Math.trunc(createdAt),
        ...typeof parsed.cwd == "string" ? { cwd: parsed.cwd } : {},
        ...typeof parsed.parentSession == "string" ? { parentSession: parsed.parentSession } : {},
        isSeeded: parsed.isSeeded === !0,
        ...typeof parsed.origin == "string" ? { origin: parsed.origin } : {},
        delegationDepth: typeof parsed.delegationDepth == "number" && Number.isInteger(parsed.delegationDepth) ? parsed.delegationDepth : 0,
        ...typeof parsed.agentPreset == "string" ? { agentPreset: parsed.agentPreset } : {}
      };
      continue;
    }
    let type = parsed.type, seq = parsed.seq, time = parsed.time;
    if (typeof type != "string" || type.length === 0)
      throw new SessionLogParseError(`Event at line ${i + 1} is missing a valid type`);
    if (typeof seq != "number" || !Number.isSafeInteger(seq) || seq < 0)
      throw new SessionLogParseError(`Event "${type}" at line ${i + 1} has an invalid seq: ${String(seq)}`);
    if (typeof time != "number" || !Number.isSafeInteger(time))
      throw new SessionLogParseError(`Event "${type}" at line ${i + 1} has an invalid time: ${String(time)}`);
    if (!("data" in parsed))
      throw new SessionLogParseError(`Event "${type}" at line ${i + 1} is missing data`);
    let record = {
      type,
      seq,
      time,
      data: parsed.data,
      ...parsed.surfaceOp !== void 0 ? { surfaceOp: parsed.surfaceOp } : {},
      ...Array.isArray(parsed.sourceEventSeqs) ? { sourceEventSeqs: parsed.sourceEventSeqs } : {},
      ...parsed.ignorable === !0 ? { ignorable: !0 } : {}
    };
    events.push(record);
  }
  if (header === void 0)
    throw new SessionLogParseError("Session log is empty (no session header found)");
  return { header, events };
}
function serializeSessionJsonl(header, events) {
  let lines = [JSON.stringify({
    type: "session",
    version: header.version,
    id: header.id,
    createdAt: header.createdAt,
    ...header.cwd !== void 0 ? { cwd: header.cwd } : {},
    ...header.parentSession !== void 0 ? { parentSession: header.parentSession } : {},
    isSeeded: header.isSeeded,
    ...header.origin !== void 0 ? { origin: header.origin } : {},
    delegationDepth: header.delegationDepth ?? 0,
    ...header.agentPreset !== void 0 ? { agentPreset: header.agentPreset } : {}
  })];
  for (let event of events) {
    let envelope = {
      type: event.type,
      seq: event.seq,
      time: event.time,
      data: event.data
    };
    event.surfaceOp !== void 0 && (envelope.surfaceOp = event.surfaceOp), event.sourceEventSeqs !== void 0 && (envelope.sourceEventSeqs = event.sourceEventSeqs), event.ignorable === !0 && (envelope.ignorable = !0), lines.push(JSON.stringify(envelope));
  }
  return `${lines.join(`
`)}
`;
}
function extractLatestTitle(events) {
  for (let i = events.length - 1; i >= 0; i--) {
    let event = events[i];
    if (event?.type !== "session/title") continue;
    let data = event.data;
    if (isRecord2(data) && typeof data.title == "string" && data.title.trim().length > 0)
      return data.title.trim();
  }
  return null;
}
function safeSessionIdSegment(id) {
  return id.replace(/[^A-Za-z0-9_-]/g, "_");
}
function buildExportZipFilename(sessionId, options) {
  if (options?.titleInFilename && options.title) {
    let slug = options.title.trim().replace(/[<>:"/\\|?*\u0000-\u001f]+/g, " ").replace(/\s+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64);
    if (slug.length > 0)
      return `dsh-session-${slug}.zip`;
  }
  return `dsh-session-${safeSessionIdSegment(sessionId)}.zip`;
}

// packages/modules/share/src/core/turns.ts
var PROMPT_PREVIEW_LIMIT = 140, RESPONSE_PREVIEW_LIMIT = 180;
function isRecord3(value) {
  return typeof value == "object" && value !== null && !Array.isArray(value);
}
function isHumanUserMessage(event) {
  if (event.type !== "user/message" || event.surfaceOp !== void 0 && event.surfaceOp !== "append") return !1;
  let data = event.data;
  if (!isRecord3(data)) return !1;
  let source = data.source;
  if (!isRecord3(source)) return !0;
  let kind = source.kind;
  return kind === "user" || kind === "user-question-reply";
}
function extractTextPreview(content, limit) {
  if (!Array.isArray(content)) return "";
  let parts = [], charBudget = limit * 2;
  for (let block of content) {
    if (!isRecord3(block) || block.type !== "text" || typeof block.text != "string") continue;
    let chunk = block.text.slice(0, charBudget);
    if (parts.push(chunk), charBudget -= chunk.length, charBudget <= 0) break;
  }
  let normalized = parts.join(" ").replace(/\s+/g, " ").trim();
  return normalized.length <= limit ? normalized : `${normalized.slice(0, limit - 1).trimEnd()}\u2026`;
}
function extractTurnEndKind(event) {
  if (!isRecord3(event.data)) return "unknown";
  let reason = event.data.reason;
  if (!isRecord3(reason)) return "unknown";
  let kind = reason.kind;
  return kind === "completed" ? "completed" : kind === "aborted" ? "aborted" : kind === "error" || kind === "failed" ? "error" : "unknown";
}
function buildTurnSummary(events, index, turnNumber, startEventIndex, endEventIndex) {
  let slice = events.slice(startEventIndex, endEventIndex), promptPreview = "", fallbackPrompt = "", responsePreview = "", toolCallCount = 0, stepCount = 0, status = "unknown", hasCompaction = !1, timestamp = slice[0]?.time ?? 0;
  for (let ev of slice)
    if (ev.type === "turn/start")
      timestamp = ev.time;
    else if (ev.type === "step/start")
      stepCount += 1;
    else if (ev.type === "tool/call")
      toolCallCount += 1;
    else if (ev.type === "compaction/summary" || ev.type === "compaction/end")
      hasCompaction = !0;
    else if (ev.type === "turn/end")
      status = extractTurnEndKind(ev);
    else if (ev.type === "user/message" && isRecord3(ev.data)) {
      let text = extractTextPreview(ev.data.content, PROMPT_PREVIEW_LIMIT);
      isHumanUserMessage(ev) ? promptPreview || (promptPreview = text, timestamp = ev.time) : !fallbackPrompt && text && !text.startsWith("<system-reminder>") && !text.startsWith("Time sampled while") && (fallbackPrompt = text);
    } else if (ev.type === "agent/inbox/spliced" && !promptPreview && isRecord3(ev.data)) {
      let inserted = ev.data.inserted;
      if (Array.isArray(inserted))
        for (let msg of inserted) {
          if (!isRecord3(msg)) continue;
          let src = msg.source;
          if (isRecord3(src) && src.kind === "user") {
            let text = extractTextPreview(msg.content, PROMPT_PREVIEW_LIMIT);
            if (text) {
              fallbackPrompt = text;
              break;
            }
          }
        }
    } else if (ev.type === "assistant/message" && isRecord3(ev.data) && isRecord3(ev.data.message)) {
      let text = extractTextPreview(ev.data.message.content, RESPONSE_PREVIEW_LIMIT);
      text && (responsePreview = text);
    }
  let refs = collectEventsAttachmentRefs(slice);
  return status === "unknown" && responsePreview && (status = "completed"), {
    index,
    turnNumber,
    startEventIndex,
    endEventIndex,
    timestamp,
    promptPreview: promptPreview || fallbackPrompt,
    responsePreview,
    eventCount: slice.length,
    toolCallCount,
    stepCount,
    imageCount: refs.images.size,
    fileCount: refs.files.size,
    status,
    hasCompaction
  };
}
function segmentSessionEvents(events) {
  let turnStartPositions = [];
  for (let i = 0; i < events.length; i++) {
    let ev = events[i];
    if (ev?.type !== "turn/start") continue;
    let rawTurn = isRecord3(ev.data) && typeof ev.data.turn == "number" ? Math.trunc(ev.data.turn) : turnStartPositions.length + 1, prev = turnStartPositions.at(-1);
    prev !== void 0 && rawTurn <= prev.turnNumber || turnStartPositions.push({ pos: i, turnNumber: rawTurn });
  }
  if (turnStartPositions.length > 0) {
    let starts = [];
    for (let t = 0; t < turnStartPositions.length; t++) {
      let start = turnStartPositions[t].pos, floor = t === 0 ? 0 : turnStartPositions[t - 1].pos + 1;
      for (; start > floor; ) {
        let prevEv = events[start - 1];
        if (!prevEv) break;
        if (prevEv.type === "agent/inbox/spliced") {
          start -= 1;
          continue;
        }
        break;
      }
      starts.push(start);
    }
    let turns2 = [];
    for (let t = 0; t < starts.length; t++) {
      let startIdx = starts[t], endIdx = t + 1 < starts.length ? starts[t + 1] : events.length, turnNumber = turnStartPositions[t].turnNumber, ordinal = t + 1;
      turns2.push({
        index: ordinal,
        turnNumber,
        startEventIndex: startIdx,
        endEventIndex: endIdx,
        summary: buildTurnSummary(events, ordinal, turnNumber, startIdx, endIdx)
      });
    }
    return {
      preambleEndIndex: starts[0] ?? events.length,
      turns: turns2,
      trailingStartIndex: events.length
    };
  }
  let humanPositions = [];
  for (let i = 0; i < events.length; i++) {
    let ev = events[i];
    ev && isHumanUserMessage(ev) && humanPositions.push(i);
  }
  if (humanPositions.length === 0)
    return {
      preambleEndIndex: events.length,
      turns: [],
      trailingStartIndex: events.length
    };
  let turns = [];
  for (let t = 0; t < humanPositions.length; t++) {
    let startIdx = humanPositions[t], endIdx = t + 1 < humanPositions.length ? humanPositions[t + 1] : events.length, ordinal = t + 1;
    turns.push({
      index: ordinal,
      turnNumber: ordinal,
      startEventIndex: startIdx,
      endEventIndex: endIdx,
      summary: buildTurnSummary(events, ordinal, ordinal, startIdx, endIdx)
    });
  }
  return {
    preambleEndIndex: humanPositions[0] ?? events.length,
    turns,
    trailingStartIndex: events.length
  };
}
function parseTurnRangeSpec(spec, totalTurns) {
  let trimmed = spec.trim();
  if (!trimmed) return [];
  if (totalTurns <= 0) return [];
  let chosen = /* @__PURE__ */ new Set(), parts = trimmed.split(/[,，\s]+/).filter(Boolean);
  for (let part of parts) {
    let rangeMatch = /^(\d+)\s*[-–~]\s*(\d+)$/.exec(part);
    if (rangeMatch) {
      let a = Number(rangeMatch[1]), b = Number(rangeMatch[2]);
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < 1) return null;
      let lo = Math.min(a, b), hi = Math.min(Math.max(a, b), totalTurns);
      for (let i = lo; i <= hi; i++) chosen.add(i);
      continue;
    }
    if (/^\d+$/.test(part)) {
      let n = Number(part);
      if (!Number.isInteger(n) || n < 1 || n > totalTurns) return null;
      chosen.add(n);
      continue;
    }
    return null;
  }
  return [...chosen].sort((a, b) => a - b);
}

// packages/modules/share/src/core/slicer.ts
var SURFACE_EVENT_TYPES = /* @__PURE__ */ new Set([
  "system/message",
  "developer/message",
  "user/message",
  "assistant/message",
  "tool/result"
]), PREAMBLE_STATE_TYPES = /* @__PURE__ */ new Set([
  "permission/preset",
  "sandbox/mode",
  "approval/policy",
  "plan/mode",
  "agent-preset/selected",
  "working-directory/change",
  "model/selection",
  "subagent/catalog",
  "subagent/descriptor",
  "subagent/model-selection-policy",
  "team/mode"
]);
function isRecord4(value) {
  return typeof value == "object" && value !== null && !Array.isArray(value);
}
function applyHeaderOverrides(header, options) {
  let next = {
    type: "session",
    version: header.version,
    id: options.overrideId ?? header.id,
    createdAt: header.createdAt,
    isSeeded: options.overrideIsSeeded ?? header.isSeeded,
    delegationDepth: options.overrideDelegationDepth ?? header.delegationDepth ?? 0
  }, cwd = options.overrideCwd !== void 0 ? options.overrideCwd : header.cwd;
  cwd !== void 0 && (next.cwd = cwd);
  let parent = options.overrideParentSession === null ? void 0 : options.overrideParentSession !== void 0 ? options.overrideParentSession : header.parentSession;
  return parent !== void 0 && (next.parentSession = parent), header.origin !== void 0 && (next.origin = header.origin), header.agentPreset !== void 0 && (next.agentPreset = header.agentPreset), next;
}
function rewriteTurnNumberInData(event, newTurn) {
  return !isRecord4(event.data) || typeof event.data.turn != "number" ? event.data : { ...event.data, turn: newTurn };
}
function sliceSessionLog(parsed, options = {}) {
  let segmented = segmentSessionEvents(parsed.events), totalTurnCount = segmented.turns.length, originalTitle = extractLatestTitle(parsed.events), normalizedCustomTitle = options.customTitle !== void 0 && options.customTitle !== null ? normalizeTitle(options.customTitle, options.maxTitleBytes ?? DEFAULT_MAX_TITLE_BYTES) : null, titleModified = normalizedCustomTitle !== null && normalizedCustomTitle !== originalTitle, selectedSet = options.selectedTurns !== void 0 ? new Set(
    options.selectedTurns.filter((n) => Number.isInteger(n) && n >= 1 && n <= totalTurnCount)
  ) : null, isFullTurnSet = selectedSet === null || totalTurnCount > 0 && selectedSet.size === totalTurnCount || totalTurnCount === 0;
  if (!(!isFullTurnSet || options.stripSeedMarkers === !0 || options.overrideIsSeeded === !1)) {
    let header2 = applyHeaderOverrides(parsed.header, options), outEvents = parsed.events.map((e) => structuredClone(e));
    if (titleModified && normalizedCustomTitle !== null) {
      let lastTime = outEvents.at(-1)?.time ?? header2.createdAt;
      outEvents.push({
        type: "session/title",
        seq: outEvents.length,
        time: Math.max(Date.now(), lastTime),
        data: {
          title: normalizedCustomTitle,
          messageSeqs: [],
          source: { kind: "user" }
        }
      });
    }
    return {
      header: header2,
      events: outEvents,
      effectiveTitle: normalizedCustomTitle ?? originalTitle,
      selectedTurnCount: totalTurnCount,
      totalTurnCount,
      sliced: !1,
      titleModified
    };
  }
  let selectedTurns = selectedSet === null ? [...segmented.turns] : segmented.turns.filter((t) => selectedSet.has(t.index)), header = applyHeaderOverrides(parsed.header, {
    ...options,
    // Sliced logs never inherit a parent fork cut; make them clean unseeded logs.
    overrideIsSeeded: options.overrideIsSeeded ?? (isFullTurnSet ? parsed.header.isSeeded : !1)
  }), renumberTurns = options.renumberTurns !== !1 && !isFullTurnSet, firstSelectedStartIdx = selectedTurns.length > 0 ? selectedTurns[0].startEventIndex : segmented.preambleEndIndex, latestPreambleState = /* @__PURE__ */ new Map(), latestSystemBefore, latestRequestHeaderBefore, latestRequestContextBefore, allRequestHeadersByOldSeq = /* @__PURE__ */ new Map();
  for (let ev of parsed.events)
    ev.type === "request/header" && allRequestHeadersByOldSeq.set(ev.seq, ev);
  let selectedOldSeqs = /* @__PURE__ */ new Set();
  for (let turn of selectedTurns)
    for (let i = turn.startEventIndex; i < turn.endEventIndex; i++) {
      let ev = parsed.events[i];
      ev && selectedOldSeqs.add(ev.seq);
    }
  let requiredHoistedHeaderSeqs = /* @__PURE__ */ new Set();
  for (let turn of selectedTurns)
    for (let i = turn.startEventIndex; i < turn.endEventIndex; i++) {
      let ev = parsed.events[i];
      if (ev?.type === "developer/message" && isRecord4(ev.data) && typeof ev.data.headerSeq == "number") {
        let refSeq = ev.data.headerSeq;
        !selectedOldSeqs.has(refSeq) && allRequestHeadersByOldSeq.has(refSeq) && requiredHoistedHeaderSeqs.add(refSeq);
      }
    }
  let preambleCandidates = [];
  if (selectedTurns.length > 0 && selectedTurns[0].index === 1)
    for (let i = 0; i < segmented.preambleEndIndex; i++) {
      let ev = parsed.events[i];
      ev && (ev.type === "session/end-seed" && (options.stripSeedMarkers || header.isSeeded === !1) || preambleCandidates.push({ event: ev, fromHoistedPreamble: !0 }));
    }
  else {
    for (let i = 0; i < firstSelectedStartIdx; i++) {
      let ev = parsed.events[i];
      ev && (PREAMBLE_STATE_TYPES.has(ev.type) ? latestPreambleState.set(ev.type, ev) : ev.type === "system/message" ? latestSystemBefore = ev : ev.type === "request/header" ? latestRequestHeaderBefore = ev : ev.type === "request/context" && (latestRequestContextBefore = ev));
    }
    let carried = [...latestPreambleState.values()];
    latestSystemBefore && carried.push(latestSystemBefore);
    for (let reqSeq of requiredHoistedHeaderSeqs) {
      let hdrEv = allRequestHeadersByOldSeq.get(reqSeq);
      hdrEv && carried.push(hdrEv);
    }
    latestRequestHeaderBefore && !requiredHoistedHeaderSeqs.has(latestRequestHeaderBefore.seq) && ((selectedTurns.length > 0 ? parsed.events.slice(selectedTurns[0].startEventIndex, selectedTurns[0].endEventIndex) : []).some((e) => e.type === "request/header") || carried.push(latestRequestHeaderBefore)), latestRequestContextBefore && ((selectedTurns.length > 0 ? parsed.events.slice(selectedTurns[0].startEventIndex, selectedTurns[0].endEventIndex) : []).some((e) => e.type === "request/context") || carried.push(latestRequestContextBefore)), carried.sort((a, b) => a.seq - b.seq);
    for (let ev of carried)
      preambleCandidates.push({ event: ev, fromHoistedPreamble: !0 });
  }
  let alreadyIncludedHeaderSeqs = new Set(
    preambleCandidates.filter((c) => c.event.type === "request/header").map((c) => c.event.seq)
  );
  for (let reqSeq of [...requiredHoistedHeaderSeqs].sort((a, b) => a - b)) {
    if (alreadyIncludedHeaderSeqs.has(reqSeq)) continue;
    let hdrEv = allRequestHeadersByOldSeq.get(reqSeq);
    hdrEv && (preambleCandidates.push({ event: hdrEv, fromHoistedPreamble: !0 }), alreadyIncludedHeaderSeqs.add(reqSeq));
  }
  let candidates = [...preambleCandidates];
  for (let idx = 0; idx < selectedTurns.length; idx++) {
    let turn = selectedTurns[idx], assignedTurn = renumberTurns ? idx + 1 : turn.turnNumber;
    for (let i = turn.startEventIndex; i < turn.endEventIndex; i++) {
      let ev = parsed.events[i];
      ev && (ev.type === "session/end-seed" && (options.stripSeedMarkers || header.isSeeded === !1 || !isFullTurnSet) || candidates.push({ event: ev, newTurn: assignedTurn }));
    }
  }
  let output = [], oldSeqToNewSeq = /* @__PURE__ */ new Map(), activeSurface = [], emittedTitle = !1;
  for (let item of candidates) {
    let src = item.event, nextSeq = output.length, clonedData = structuredClone(
      item.newTurn !== void 0 ? rewriteTurnNumberInData(src, item.newTurn) : src.data
    );
    if (src.type === "developer/message" && isRecord4(clonedData) && typeof clonedData.headerSeq == "number") {
      let mappedHeaderSeq = oldSeqToNewSeq.get(clonedData.headerSeq);
      if (mappedHeaderSeq !== void 0)
        clonedData.headerSeq = mappedHeaderSeq;
      else {
        let msg = clonedData.message;
        if (isRecord4(msg) && Array.isArray(msg.content) && msg.content.some((b) => isRecord4(b) && b.type === "tool-addition")) continue;
        delete clonedData.headerSeq;
      }
    }
    if (src.type === "image/offload") {
      if (!isRecord4(clonedData) || !Array.isArray(clonedData.targets)) continue;
      let activeByNewSeq = new Map(activeSurface.map((n) => [n.newSeq, n])), remappedTargets = [], seenSeq = /* @__PURE__ */ new Set();
      for (let rawTarget of clonedData.targets) {
        if (!isRecord4(rawTarget) || typeof rawTarget.seq != "number" || !Array.isArray(rawTarget.imageIndexes)) continue;
        let mappedSeq = oldSeqToNewSeq.get(rawTarget.seq);
        if (mappedSeq === void 0 || seenSeq.has(mappedSeq)) continue;
        let node = activeByNewSeq.get(mappedSeq);
        !node || node.type !== "user/message" && node.type !== "tool/result" || rawTarget.imageIndexes.length !== 0 && (seenSeq.add(mappedSeq), remappedTargets.push({ seq: mappedSeq, imageIndexes: rawTarget.imageIndexes }));
      }
      if (remappedTargets.length === 0) continue;
      clonedData.targets = remappedTargets;
    }
    if ((src.type === "session/title" || src.type === "session/title-llm-request") && isRecord4(clonedData) && (Array.isArray(clonedData.messageSeqs) && (clonedData.messageSeqs = clonedData.messageSeqs.map((s) => typeof s == "number" ? oldSeqToNewSeq.get(s) : void 0).filter((s) => s !== void 0)), src.type === "session/title")) {
      if (normalizedCustomTitle !== null) continue;
      emittedTitle = !0;
    }
    if (item.fromHoistedPreamble && src.type === "system/message") {
      isRecord4(clonedData) && typeof clonedData.turn == "number" && (clonedData.turn = 1, typeof clonedData.step == "number" && (clonedData.step = 1));
      let emitted2 = {
        type: "system/message",
        seq: nextSeq,
        time: src.time,
        data: clonedData,
        surfaceOp: "append"
      };
      output.push(emitted2), oldSeqToNewSeq.set(src.seq, nextSeq), activeSurface.push({ newSeq: nextSeq, oldSeq: src.seq, type: "system/message" });
      continue;
    }
    if (SURFACE_EVENT_TYPES.has(src.type)) {
      let op = src.surfaceOp ?? "append";
      if (op === "append") {
        let emitted2 = {
          type: src.type,
          seq: nextSeq,
          time: src.time,
          data: clonedData,
          surfaceOp: "append",
          ...src.ignorable === !0 ? { ignorable: !0 } : {}
        };
        output.push(emitted2), oldSeqToNewSeq.set(src.seq, nextSeq), activeSurface.push({ newSeq: nextSeq, oldSeq: src.seq, type: src.type });
        continue;
      }
      let oldSources = new Set(src.sourceEventSeqs ?? []), matchingIndices = [];
      for (let idx = 0; idx < activeSurface.length; idx++) {
        let node = activeSurface[idx];
        (node.oldSeq >= op.startSeq && node.oldSeq <= op.endSeq || oldSources.has(node.oldSeq)) && matchingIndices.push(idx);
      }
      if (src.type === "tool/result") {
        if (matchingIndices.length !== 1) continue;
        let targetIdx = matchingIndices[0], targetNode = activeSurface[targetIdx];
        if (targetNode.type !== "tool/result") continue;
        let emitted2 = {
          type: "tool/result",
          seq: nextSeq,
          time: src.time,
          data: clonedData,
          surfaceOp: { op: "replace", startSeq: targetNode.newSeq, endSeq: targetNode.newSeq },
          sourceEventSeqs: [targetNode.newSeq]
        };
        output.push(emitted2), oldSeqToNewSeq.set(src.seq, nextSeq), activeSurface.splice(targetIdx, 1, { newSeq: nextSeq, oldSeq: src.seq, type: "tool/result" });
        continue;
      }
      if (src.type === "system/message") {
        let head = activeSurface[0];
        if (head && head.type === "system/message") {
          let emitted2 = {
            type: "system/message",
            seq: nextSeq,
            time: src.time,
            data: clonedData,
            surfaceOp: { op: "replace", startSeq: head.newSeq, endSeq: head.newSeq },
            sourceEventSeqs: [head.newSeq]
          };
          output.push(emitted2), oldSeqToNewSeq.set(src.seq, nextSeq), activeSurface.splice(0, 1, { newSeq: nextSeq, oldSeq: src.seq, type: "system/message" });
        } else {
          let emitted2 = {
            type: "system/message",
            seq: nextSeq,
            time: src.time,
            data: clonedData,
            surfaceOp: "append"
          };
          output.push(emitted2), oldSeqToNewSeq.set(src.seq, nextSeq), activeSurface.push({ newSeq: nextSeq, oldSeq: src.seq, type: "system/message" });
        }
        continue;
      }
      let minAllowedIdx = activeSurface[0]?.type === "system/message" ? 1 : 0, safeIndices = matchingIndices.filter((i) => i >= minAllowedIdx);
      if (safeIndices.length > 0) {
        let firstIdx = safeIndices[0], lastIdx = safeIndices[safeIndices.length - 1], shadowed = activeSurface.slice(firstIdx, lastIdx + 1), startNode = shadowed[0], endNode = shadowed[shadowed.length - 1], emitted2 = {
          type: src.type,
          seq: nextSeq,
          time: src.time,
          data: clonedData,
          surfaceOp: { op: "replace", startSeq: startNode.newSeq, endSeq: endNode.newSeq },
          sourceEventSeqs: shadowed.map((n) => n.newSeq)
        };
        output.push(emitted2), oldSeqToNewSeq.set(src.seq, nextSeq), activeSurface.splice(firstIdx, shadowed.length, { newSeq: nextSeq, oldSeq: src.seq, type: src.type });
      } else {
        let emitted2 = {
          type: src.type,
          seq: nextSeq,
          time: src.time,
          data: clonedData,
          surfaceOp: "append"
        };
        output.push(emitted2), oldSeqToNewSeq.set(src.seq, nextSeq), activeSurface.push({ newSeq: nextSeq, oldSeq: src.seq, type: src.type });
      }
      continue;
    }
    let emitted = {
      type: src.type,
      seq: nextSeq,
      time: src.time,
      data: clonedData,
      ...src.ignorable === !0 ? { ignorable: !0 } : {}
    };
    output.push(emitted), oldSeqToNewSeq.set(src.seq, nextSeq);
  }
  let finalTitle = normalizedCustomTitle ?? originalTitle;
  if (normalizedCustomTitle !== null) {
    let lastTime = output.at(-1)?.time ?? header.createdAt;
    output.push({
      type: "session/title",
      seq: output.length,
      time: Math.max(Date.now(), lastTime),
      data: {
        title: normalizedCustomTitle,
        messageSeqs: [],
        source: { kind: "user" }
      }
    });
  } else if (!emittedTitle && originalTitle !== null) {
    let lastTime = output.at(-1)?.time ?? header.createdAt;
    output.push({
      type: "session/title",
      seq: output.length,
      time: lastTime,
      data: {
        title: originalTitle,
        messageSeqs: [],
        source: { kind: "fallback" }
      }
    });
  }
  return {
    header,
    events: output,
    effectiveTitle: finalTitle,
    selectedTurnCount: selectedTurns.length,
    totalTurnCount,
    sliced: !isFullTurnSet,
    titleModified
  };
}

// packages/modules/share/src/host/exporter.ts
var MISSING_ATTACHMENTS_FILENAME = "attachments-missing.txt", UNREADABLE_ATTACHMENT_CODES = /* @__PURE__ */ new Set(["ATTACHMENT_NOT_FOUND", "INVALID_ATTACHMENT_REF"]), PUSH_CHUNK_CODE_UNITS = 65536, PUSH_CHUNK_BYTES = 65536, RESPONSE_HIGH_WATER_MARK_BYTES = 65536;
function isNotFoundError(error) {
  if (!(error instanceof Error)) return !1;
  if (error.name === "SessionPersistenceNotFoundError") return !0;
  let code = error.code;
  return code === "SESSION_PERSISTENCE_NOT_FOUND" || code === "SESSION_QUERY_SESSION_NOT_FOUND" || code === "ENOENT";
}
function isUnreadableAttachmentError(error) {
  if (!(error instanceof Error)) return !1;
  let code = error.code;
  return typeof code == "string" && UNREADABLE_ATTACHMENT_CODES.has(code);
}
async function flushLiveSession(sessions, sessionId, signal) {
  if (signal?.throwIfAborted(), !sessions) return;
  let live = sessions.get(SessionId(sessionId));
  live && (await sessions.flush(live), signal?.throwIfAborted());
}
async function readStoredSessionLog(persistence, sessionId, signal) {
  let options = signal ? { signal } : void 0, handle;
  try {
    handle = await persistence.open(sessionId, "read", options);
  } catch (error) {
    if (isNotFoundError(error)) return;
    throw error;
  }
  try {
    let { events } = await handle.read(0, void 0, options);
    return { header: handle.header, events };
  } finally {
    await handle.close();
  }
}
function flattenLineageIds(nodes, seen = /* @__PURE__ */ new Set(), out = []) {
  for (let node of nodes) {
    let id = node.session?.header?.id;
    typeof id == "string" && id.length > 0 && !seen.has(id) && (seen.add(id), out.push(id), flattenLineageIds(node.descendants ?? [], seen, out));
  }
  return out;
}
async function inspectStoredSession(deps, sessionId, signal) {
  if (!deps.sessionPersistence)
    throw new Error("sessionPersistence service is unavailable");
  await flushLiveSession(deps.sessions, sessionId, signal);
  let parsed = await readStoredSessionLog(deps.sessionPersistence, sessionId, signal);
  if (signal?.throwIfAborted(), !parsed) return;
  let segmented = segmentSessionEvents(parsed.events), refs = collectEventsAttachmentRefs(parsed.events), originalTitle = extractLatestTitle(parsed.events), fallbackTitle = segmented.turns[0]?.summary.promptPreview || sessionId, subagentIds = [];
  if (deps.sessionQuery)
    try {
      let lineage = await deps.sessionQuery.traceSession(sessionId, signal);
      signal?.throwIfAborted(), subagentIds = flattenLineageIds(lineage.descendants ?? [], /* @__PURE__ */ new Set([sessionId]));
    } catch {
      subagentIds = [];
    }
  return {
    sessionId,
    title: originalTitle ?? fallbackTitle,
    originalTitle,
    createdAt: parsed.header.createdAt,
    cwd: parsed.header.cwd ?? null,
    totalEvents: parsed.events.length,
    turns: segmented.turns.map((t) => t.summary),
    imageCount: refs.images.size,
    fileCount: refs.files.size,
    subagentCount: subagentIds.length,
    subagentIds
  };
}
async function headOf(stream, open) {
  let iterator = stream[Symbol.asyncIterator](), close = async () => {
    open.delete(close), await iterator.return?.();
  };
  open.add(close);
  let head;
  try {
    head = await iterator.next();
  } catch (error) {
    throw await close(), error;
  }
  return (async function* () {
    try {
      for (head.done || (yield head.value); ; ) {
        let next = await iterator.next();
        if (next.done) return;
        yield next.value;
      }
    } finally {
      await close();
    }
  })();
}
var ResponseCapacityGate = class {
  releasePending;
  async wait(controller, signal) {
    signal.throwIfAborted(), !(controller.desiredSize === null || controller.desiredSize > 0) && (await new Promise((resolve) => {
      let release = () => {
        this.releasePending = void 0, signal.removeEventListener("abort", release), resolve();
      };
      this.releasePending = release, signal.addEventListener("abort", release, { once: !0 });
    }), signal.throwIfAborted());
  }
  pulled() {
    this.releasePending?.();
  }
}, textEncoder = new TextEncoder();
async function pushTextChunks(deflate, content, controller, capacity, signal) {
  let offset = 0, finalChunk = !1;
  do {
    signal.throwIfAborted();
    let end = Math.min(offset + PUSH_CHUNK_CODE_UNITS, content.length);
    if (end < content.length && end - offset > 1) {
      let last = content.charCodeAt(end - 1);
      last >= 55296 && last <= 56319 && (end -= 1);
    }
    finalChunk = end >= content.length, deflate.push(textEncoder.encode(content.slice(offset, end)), finalChunk), offset = end, await capacity.wait(controller, signal);
  } while (!finalChunk);
}
async function pushBinaryChunks(deflate, data, controller, capacity, signal) {
  if (data.byteLength === 0) {
    deflate.push(data, !0);
    return;
  }
  for (let offset = 0; offset < data.byteLength; offset += PUSH_CHUNK_BYTES) {
    signal.throwIfAborted();
    let end = Math.min(offset + PUSH_CHUNK_BYTES, data.byteLength);
    deflate.push(data.subarray(offset, end), end >= data.byteLength), await capacity.wait(controller, signal);
  }
}
async function pushStreamChunks(deflate, chunks, controller, capacity, signal) {
  let pending;
  for await (let chunk of chunks)
    signal.throwIfAborted(), chunk.byteLength !== 0 && (pending !== void 0 && (deflate.push(pending, !1), await capacity.wait(controller, signal)), pending = chunk);
  deflate.push(pending ?? new Uint8Array(0), !0), await capacity.wait(controller, signal);
}
async function prepareSelectiveExport(deps, options, signal) {
  if (!deps.sessionPersistence)
    throw new Error("sessionPersistence service is unavailable");
  await flushLiveSession(deps.sessions, options.sessionId, signal);
  let stored = await readStoredSessionLog(deps.sessionPersistence, options.sessionId, signal);
  if (signal?.throwIfAborted(), !stored) return;
  let segmented = segmentSessionEvents(stored.events), selectedTurns;
  if (options.turnsSpec && options.turnsSpec.trim().toLowerCase() !== "all") {
    let parsed = parseTurnRangeSpec(options.turnsSpec, segmented.turns.length);
    if (parsed === null || segmented.turns.length > 0 && parsed.length === 0)
      throw new Error(`Invalid turns selection "${options.turnsSpec}"`);
    selectedTurns = parsed;
  }
  let sliced = sliceSessionLog(stored, {
    selectedTurns,
    customTitle: options.customTitle,
    maxTitleBytes: options.maxTitleBytes ?? DEFAULT_MAX_TITLE_BYTES,
    renumberTurns: !0
  }), rootLog = { header: sliced.header, events: sliced.events }, rootText = serializeSessionJsonl(sliced.header, sliced.events);
  return {
    sessionId: options.sessionId,
    rootLog,
    rootText,
    effectiveTitle: sliced.effectiveTitle,
    sliced: sliced.sliced,
    includeDescendants: options.includeDescendants
  };
}
async function* selectiveZipEntries(deps, plan, signal) {
  let media = /* @__PURE__ */ new Map(), files = /* @__PURE__ */ new Map(), rememberAttachments = (log) => {
    let refs = collectEventsAttachmentRefs(log.events);
    for (let [id, ref] of refs.images) media.set(id, ref);
    for (let [key, ref] of refs.files) files.set(key, ref);
  };
  if (rememberAttachments(plan.rootLog), yield { path: SESSION_LOG_FILENAME, content: plan.rootText }, plan.includeDescendants && deps.sessionQuery && deps.sessionPersistence) {
    let lineage = await deps.sessionQuery.traceSession(plan.sessionId, signal);
    signal?.throwIfAborted();
    let seen = /* @__PURE__ */ new Set([plan.sessionId]), collectSubtree = async function* (nodes, filterByRootReference) {
      for (let node of nodes) {
        signal?.throwIfAborted();
        let id = node.session?.header?.id;
        if (!id || seen.has(id) || filterByRootReference && !eventsMentionSessionId(plan.rootLog.events, id))
          continue;
        seen.add(id), await flushLiveSession(deps.sessions, id, signal);
        let childLog = await readStoredSessionLog(deps.sessionPersistence, id, signal);
        signal?.throwIfAborted(), childLog && (rememberAttachments(childLog), yield {
          path: `subagents/${safeSessionIdSegment(id)}/${SESSION_LOG_FILENAME}`,
          content: serializeSessionJsonl(childLog.header, childLog.events)
        }, yield* collectSubtree(node.descendants ?? [], !1));
      }
    };
    yield* collectSubtree(lineage.descendants ?? [], plan.sliced);
  }
  let missing = [], openStreams = /* @__PURE__ */ new Set();
  try {
    if (deps.attachments) {
      for (let ref of media.values()) {
        signal?.throwIfAborted();
        try {
          let stored = await deps.attachments.readImage(ref, signal);
          signal?.throwIfAborted(), yield { path: mediaEntryPath(ref), data: stored.data };
        } catch (error) {
          if (!isUnreadableAttachmentError(error)) throw error;
          missing.push(`${mediaEntryPath(ref)}	${error.message}`);
        }
      }
      if (typeof deps.attachments.readFileStream == "function")
        for (let ref of files.values()) {
          signal?.throwIfAborted();
          try {
            let chunks = await headOf(deps.attachments.readFileStream(ref, signal), openStreams);
            yield { path: fileEntryPath(ref), chunks };
          } catch (error) {
            if (!isUnreadableAttachmentError(error)) throw error;
            missing.push(`${fileEntryPath(ref)}	${error.message}`);
          }
        }
    }
  } finally {
    await Promise.allSettled([...openStreams].map((close) => close()));
  }
  missing.length > 0 && (yield { path: MISSING_ATTACHMENTS_FILENAME, content: `${missing.join(`
`)}
` });
}
function streamSelectiveZip(deps, plan, compressionLevel, signal) {
  let consumerAbort = new AbortController(), producerSignal = AbortSignal.any([signal, consumerAbort.signal]), zip, zipTerminated = !1, capacity = new ResponseCapacityGate(), terminateZip = () => {
    zip === void 0 || zipTerminated || (zipTerminated = !0, zip.terminate());
  };
  return new ReadableStream(
    {
      start(controller) {
        let archive = new Zip((error, data, final) => {
          if (error) {
            controller.error(error);
            return;
          }
          data.byteLength > 0 && controller.enqueue(data), final && controller.close();
        });
        zip = archive, (async () => {
          try {
            for await (let entry of selectiveZipEntries(deps, plan, producerSignal)) {
              let deflate = new ZipDeflate(entry.path, { level: compressionLevel });
              archive.add(deflate), entry.content !== void 0 ? await pushTextChunks(deflate, entry.content, controller, capacity, producerSignal) : entry.data !== void 0 ? await pushBinaryChunks(deflate, entry.data, controller, capacity, producerSignal) : entry.chunks !== void 0 && await pushStreamChunks(deflate, entry.chunks, controller, capacity, producerSignal);
            }
            archive.end();
          } catch (error) {
            terminateZip(), controller.error(error instanceof Error ? error : new Error(String(error)));
          }
        })();
      },
      pull() {
        capacity.pulled();
      },
      cancel(reason) {
        consumerAbort.abort(reason instanceof Error ? reason : new Error("session export stream cancelled")), terminateZip();
      }
    },
    {
      highWaterMark: RESPONSE_HIGH_WATER_MARK_BYTES,
      size: (chunk) => chunk.byteLength
    }
  );
}
function buildContentDisposition(filename) {
  let asciiFallback = filename.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_") || "dsh-session.zip", encoded = encodeURIComponent(filename);
  return `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`;
}
async function handleInspectRoute(deps, request) {
  let sessionId = new URL(request.url).searchParams.get("sessionId")?.trim() ?? "";
  if (!sessionId)
    return new Response(JSON.stringify({ error: "missing sessionId query parameter" }), {
      status: 400,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  try {
    let info = await inspectStoredSession(deps, sessionId, request.signal);
    return info ? new Response(JSON.stringify(info), {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store"
      }
    }) : new Response(JSON.stringify({ error: "session not found" }), {
      status: 404,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  } catch (error) {
    if (request.signal.aborted) throw error;
    return new Response(JSON.stringify({ error: "failed to inspect session log" }), {
      status: 500,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  }
}
async function handleExportRoute(deps, request, settings, compressionLevel = DEFAULT_COMPRESSION_LEVEL) {
  let url = new URL(request.url), sessionId = url.searchParams.get("sessionId")?.trim() ?? "", turnsSpec = url.searchParams.get("turns"), customTitle = url.searchParams.get("title"), descendantsParam = url.searchParams.get("includeDescendants"), titleInFilenameParam = url.searchParams.get("titleInFilename");
  if (!sessionId)
    return new Response("missing sessionId query parameter", { status: 400 });
  if (descendantsParam !== null && descendantsParam !== "true" && descendantsParam !== "false")
    return new Response("invalid includeDescendants query parameter", { status: 400 });
  if (!deps.sessionPersistence)
    return new Response("session export unavailable: missing sessionPersistence service", { status: 500 });
  let includeDescendants = descendantsParam !== null ? descendantsParam === "true" : settings.defaultIncludeDescendants, titleInFilename = titleInFilenameParam !== null ? titleInFilenameParam === "true" : settings.titleInFilename, plan;
  try {
    plan = await prepareSelectiveExport(
      deps,
      { sessionId, turnsSpec, customTitle, includeDescendants },
      request.signal
    );
  } catch (error) {
    if (request.signal.aborted) throw error;
    let message = error instanceof Error ? error.message : "export preparation failed", status = message.startsWith("Invalid turns selection") ? 400 : 500;
    return new Response(message, { status });
  }
  if (!plan)
    return new Response("session not found", { status: 404 });
  let filename = buildExportZipFilename(sessionId, {
    title: plan.effectiveTitle,
    titleInFilename
  }), headers = {
    "content-type": "application/zip",
    "content-disposition": buildContentDisposition(filename),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  };
  if (request.method === "HEAD")
    return new Response(null, { status: 200, headers });
  let stream = streamSelectiveZip(deps, plan, compressionLevel, request.signal);
  return new Response(stream, { status: 200, headers });
}

// packages/modules/share/src/host/importer.ts
import { randomUUID } from "node:crypto";
import { stat } from "node:fs/promises";
import {
  SessionId as SessionId2
} from "@deepseek-ai/dsh-session";
import { validateSessionLog } from "@deepseek-ai/dsh-session-store";

// packages/modules/share/src/core/archive.ts
var ShareArchiveError = class extends Error {
  constructor(reason, message) {
    super(message);
    this.reason = reason;
    this.name = "ShareArchiveError";
  }
}, decoder = new TextDecoder("utf-8", { fatal: !1 }), encoder = new TextEncoder();
function isZipBytes(bytes) {
  return bytes.byteLength >= 4 && bytes[0] === 80 && bytes[1] === 75 && (bytes[2] === 3 && bytes[3] === 4 || bytes[2] === 5 && bytes[3] === 6);
}
function normalizeEntryPath(rawPath) {
  return rawPath.replaceAll("\\", "/").replace(/^\.\//, "");
}
var ROOT_LOG_RE = /^session(?:\.v(\d+))?\.jsonl$/i, SUBAGENT_LOG_RE = /^subagents\/([^/]+)\/session(?:\.v(\d+))?\.jsonl$/i;
function findRootLogKey(entries) {
  let keys = Object.keys(entries), direct = keys.filter((k) => ROOT_LOG_RE.test(normalizeEntryPath(k)));
  if (direct.length > 0)
    return direct.find((k) => normalizeEntryPath(k).toLowerCase() === "session.v4.jsonl") ?? direct[0];
  let wrapped = keys.filter((k) => {
    let parts = normalizeEntryPath(k).split("/");
    return parts.length === 2 && ROOT_LOG_RE.test(parts[1] ?? "");
  });
  if (wrapped.length === 1) return wrapped[0];
}
function stripWrapperPrefix(entryPath, wrapperPrefix) {
  let norm = normalizeEntryPath(entryPath);
  return wrapperPrefix && norm.startsWith(wrapperPrefix) ? norm.slice(wrapperPrefix.length) : norm;
}
function parseJsonlBytes(bytes, label) {
  try {
    let log = parseSessionJsonl(decoder.decode(bytes));
    if (log.header.version !== 4)
      throw new ShareArchiveError(
        "unsupported-version",
        `${label} uses session format v${log.header.version}; only DSH v4 session logs are supported.`
      );
    return log;
  } catch (error) {
    throw error instanceof ShareArchiveError ? error : error instanceof SessionLogParseError ? new ShareArchiveError("invalid-session", `${label}: ${error.message}`) : new ShareArchiveError("invalid-session", `${label}: ${error instanceof Error ? error.message : String(error)}`);
  }
}
function unpackShareArchive(bytes, options) {
  let maxEntryBytes = options?.maxEntryBytes ?? DEFAULT_MAX_ENTRY_BYTES;
  if (bytes.byteLength === 0)
    throw new ShareArchiveError("invalid-archive", "The uploaded file is empty.");
  if (!isZipBytes(bytes)) {
    if (bytes.byteLength > maxEntryBytes)
      throw new ShareArchiveError("too-large", `The session log exceeds the ${maxEntryBytes}-byte entry limit.`);
    return {
      format: "jsonl",
      root: parseJsonlBytes(bytes, "session.v4.jsonl"),
      subagents: [],
      media: [],
      files: [],
      missingAttachments: []
    };
  }
  let unzipped;
  try {
    unzipped = unzipSync(bytes, {
      filter(file) {
        if (file.originalSize > maxEntryBytes)
          throw new ShareArchiveError(
            "too-large",
            `Archive entry "${file.name}" (${file.originalSize} bytes) exceeds the ${maxEntryBytes}-byte limit.`
          );
        return !file.name.endsWith("/");
      }
    });
  } catch (error) {
    throw error instanceof ShareArchiveError ? error : new ShareArchiveError(
      "invalid-archive",
      `Unable to read ZIP archive: ${error instanceof Error ? error.message : String(error)}`
    );
  }
  let rootKey = findRootLogKey(unzipped);
  if (!rootKey)
    throw new ShareArchiveError(
      "invalid-archive",
      "No DSH session log (session.v4.jsonl) was found inside the ZIP archive."
    );
  let normalizedRoot = normalizeEntryPath(rootKey), slashIdx = normalizedRoot.lastIndexOf("/"), wrapperPrefix = slashIdx >= 0 ? normalizedRoot.slice(0, slashIdx + 1) : "", root = parseJsonlBytes(unzipped[rootKey], normalizedRoot), subagents = [], media = [], files = [], missingAttachments = [];
  for (let [rawKey, entryData] of Object.entries(unzipped)) {
    if (rawKey === rootKey) continue;
    let rel = stripWrapperPrefix(rawKey, wrapperPrefix);
    if (!rel || rel.startsWith("__MACOSX/")) continue;
    if (rel === "attachments-missing.txt") {
      let text = decoder.decode(entryData);
      for (let line of text.split(/\r?\n/)) {
        let trimmed = line.trim();
        trimmed && missingAttachments.push(trimmed);
      }
      continue;
    }
    let subMatch = SUBAGENT_LOG_RE.exec(rel);
    if (subMatch) {
      let segment = subMatch[1], log = parseJsonlBytes(entryData, rel);
      subagents.push({ path: rel, segment, log });
      continue;
    }
    let parsedMedia = parseMediaEntryPath(rel);
    if (parsedMedia) {
      media.push({ path: rel, parsed: parsedMedia, data: entryData });
      continue;
    }
    let parsedFile = parseFileEntryPath(rel);
    parsedFile && files.push({ path: rel, parsed: parsedFile, data: entryData });
  }
  return {
    format: "zip",
    root,
    subagents,
    media,
    files,
    missingAttachments
  };
}

// packages/modules/share/src/host/importer.ts
var ShareImportError = class extends Error {
  constructor(reason, message, options) {
    super(message, options);
    this.reason = reason;
    this.name = "ShareImportError";
  }
};
async function isExistingDirectory(dirPath) {
  try {
    return (await stat(dirPath)).isDirectory();
  } catch {
    return !1;
  }
}
function defaultCreateSessionId() {
  return `session-${randomUUID()}`;
}
function orderSubagentsTopologically(rootOldId, subagents) {
  let byId = /* @__PURE__ */ new Map();
  for (let sub of subagents)
    byId.set(sub.log.header.id, sub);
  let ordered = [], visited = /* @__PURE__ */ new Set([rootOldId]), visit = (sub, stack) => {
    let id = sub.log.header.id;
    if (visited.has(id) || stack.has(id)) return;
    stack.add(id);
    let parentId = sub.log.header.parentSession;
    parentId && parentId !== rootOldId && byId.has(parentId) && !visited.has(parentId) && visit(byId.get(parentId), stack), stack.delete(id), visited.add(id), ordered.push(sub);
  };
  for (let sub of subagents)
    visit(sub, /* @__PURE__ */ new Set());
  return ordered;
}
function filterReferencedSubagents(rootEvents, subagents) {
  if (subagents.length === 0) return [];
  let keptIds = /* @__PURE__ */ new Set(), byId = new Map(subagents.map((s) => [s.log.header.id, s]));
  for (let sub of subagents) {
    let id = sub.log.header.id;
    eventsMentionSessionId(rootEvents, id) && keptIds.add(id);
  }
  let grew = !0;
  for (; grew; ) {
    grew = !1;
    for (let sub of subagents) {
      let id = sub.log.header.id;
      if (!keptIds.has(id)) {
        if (sub.log.header.parentSession && keptIds.has(sub.log.header.parentSession)) {
          keptIds.add(id), grew = !0;
          continue;
        }
        for (let keptId of keptIds) {
          let parent = byId.get(keptId);
          if (parent && eventsMentionSessionId(parent.log.events, id)) {
            keptIds.add(id), grew = !0;
            break;
          }
        }
      }
    }
  }
  return subagents.filter((s) => keptIds.has(s.log.header.id));
}
function validateWithDshSession(id, events, header, messageProjections) {
  let brandedId = SessionId2(id), dshHeader = {
    version: SESSION_FORMAT_VERSION,
    id: brandedId,
    createdAt: header.createdAt,
    ...header.cwd !== void 0 ? { cwd: header.cwd } : {},
    ...header.parentSession !== void 0 ? { parentSession: SessionId2(header.parentSession) } : {},
    isSeeded: !1,
    ...header.origin !== void 0 ? { origin: header.origin } : {},
    delegationDepth: header.delegationDepth ?? 0,
    ...header.agentPreset !== void 0 ? { agentPreset: header.agentPreset } : {}
  };
  validateSessionLog(
    dshHeader,
    events,
    void 0,
    void 0,
    messageProjections
  );
}
async function importSessionArchive(deps, request, signal) {
  let maxEntryBytes = request.limits?.maxEntryBytes ?? DEFAULT_MAX_ENTRY_BYTES, maxTitleBytes = request.limits?.maxTitleBytes ?? DEFAULT_MAX_TITLE_BYTES, createId = deps.createSessionId ?? defaultCreateSessionId, warnings = [], warn = (msg) => {
    warnings.push(msg), deps.warn?.(`dsh-share: ${msg}`);
  }, assertWorkspace = async () => {
    if (!deps.workspaceRegistered(request.workspace.id) || !await isExistingDirectory(request.workspace.path))
      throw new ShareImportError(
        "workspace-not-found",
        `Workspace "${request.workspace.id}" is unavailable or its directory no longer exists.`
      );
  };
  request.onProgress?.("reading", 0, 1), await assertWorkspace(), signal.throwIfAborted();
  let unpacked;
  try {
    unpacked = unpackShareArchive(request.bytes, { maxEntryBytes });
  } catch (error) {
    throw error instanceof ShareArchiveError ? new ShareImportError(error.reason, error.message, { cause: error }) : new ShareImportError("invalid-archive", error instanceof Error ? error.message : String(error), { cause: error });
  }
  for (let miss of unpacked.missingAttachments)
    warn(`Archive noted missing attachment: ${miss}`);
  let segmentedRoot = segmentSessionEvents(unpacked.root.events), selectedTurns;
  if (request.turnsSpec && request.turnsSpec.trim().toLowerCase() !== "all") {
    let parsed = parseTurnRangeSpec(request.turnsSpec, segmentedRoot.turns.length);
    if (parsed === null || segmentedRoot.turns.length > 0 && parsed.length === 0)
      throw new ShareImportError("invalid-session", `Invalid turn selection "${request.turnsSpec}".`);
    selectedTurns = parsed;
  }
  let rootSliced = sliceSessionLog(unpacked.root, {
    selectedTurns,
    customTitle: request.customTitle,
    maxTitleBytes,
    renumberTurns: !0,
    stripSeedMarkers: !0,
    overrideCwd: request.workspace.path,
    overrideIsSeeded: !1,
    overrideParentSession: null,
    overrideDelegationDepth: 0
  }), candidateSubagents = rootSliced.sliced ? filterReferencedSubagents(rootSliced.events, unpacked.subagents) : [...unpacked.subagents], orderedSubagents = orderSubagentsTopologically(unpacked.root.header.id, candidateSubagents), neededImages = /* @__PURE__ */ new Set(), neededFiles = /* @__PURE__ */ new Set(), recordRefs = (events) => {
    let refs = collectEventsAttachmentRefs(events);
    for (let id of refs.images.keys()) neededImages.add(id);
    for (let ref of refs.files.values())
      neededFiles.add(ref.attachmentId), neededFiles.add(`${ref.attachmentId}\0${ref.name}`);
  };
  recordRefs(rootSliced.events);
  for (let sub of orderedSubagents) recordRefs(sub.log.events);
  let mediaToStore = unpacked.media.filter((m) => neededImages.has(m.parsed.attachmentId)), filesToStore = unpacked.files.filter(
    (f) => neededFiles.has(`${f.parsed.attachmentId}\0${f.parsed.name}`) || neededFiles.has(f.parsed.attachmentId)
  ), totalAttachments = mediaToStore.length + filesToStore.length, storedAttachmentProgress = 0, importedImages = 0, importedFiles = 0, imageRefMap = /* @__PURE__ */ new Map(), fileRefMap = /* @__PURE__ */ new Map();
  if (totalAttachments > 0)
    if (request.onProgress?.("attachments", 0, totalAttachments), !deps.attachments)
      warn("Attachment service is unavailable; imported messages will keep original attachment references.");
    else {
      for (let entry of mediaToStore) {
        signal.throwIfAborted();
        try {
          let saved = await deps.attachments.saveImage({
            data: entry.data,
            mediaType: entry.parsed.mediaType
          });
          imageRefMap.set(entry.parsed.attachmentId, saved), importedImages += 1;
        } catch (error) {
          signal.throwIfAborted(), warn(`Image ${entry.path} could not be stored: ${error instanceof Error ? error.message : String(error)}`);
        }
        storedAttachmentProgress += 1, request.onProgress?.("attachments", storedAttachmentProgress, totalAttachments);
      }
      for (let entry of filesToStore) {
        if (signal.throwIfAborted(), typeof deps.attachments.saveFile != "function") {
          warn(`File ${entry.parsed.name} skipped: mounted attachment store does not support saveFile.`), storedAttachmentProgress += 1, request.onProgress?.("attachments", storedAttachmentProgress, totalAttachments);
          continue;
        }
        try {
          let saved = await deps.attachments.saveFile({
            data: entry.data,
            name: entry.parsed.name
          });
          fileRefMap.set(`${entry.parsed.attachmentId}\0${entry.parsed.name}`, saved), fileRefMap.set(entry.parsed.attachmentId, saved), importedFiles += 1;
        } catch (error) {
          signal.throwIfAborted(), warn(`File ${entry.path} could not be stored: ${error instanceof Error ? error.message : String(error)}`);
        }
        storedAttachmentProgress += 1, request.onProgress?.("attachments", storedAttachmentProgress, totalAttachments);
      }
    }
  let newRootId = createId(), sessionIdMap = /* @__PURE__ */ new Map([[unpacked.root.header.id, newRootId]]);
  for (let sub of orderedSubagents)
    sessionIdMap.set(sub.log.header.id, createId());
  let subagentIdMap = /* @__PURE__ */ new Map();
  for (let sub of orderedSubagents) {
    let mapped = sessionIdMap.get(sub.log.header.id);
    mapped && subagentIdMap.set(sub.log.header.id, mapped);
  }
  let prepareForPersistence = (rawHeader, rawEvents, targetId, parentId, delegationDepth) => {
    let withAttachments = rewriteEventsAttachmentRefs(rawEvents, imageRefMap, fileRefMap), withSubagentIds = subagentIdMap.size > 0 ? withAttachments.map((ev) => ({ ...ev, data: remapSessionIdsInValue(ev.data, subagentIdMap) })) : withAttachments;
    return { header: {
      version: SESSION_FORMAT_VERSION,
      id: SessionId2(targetId),
      createdAt: rawHeader.createdAt,
      cwd: request.workspace.path,
      ...parentId !== void 0 ? { parentSession: SessionId2(parentId) } : {},
      isSeeded: !1,
      ...rawHeader.origin !== void 0 ? { origin: rawHeader.origin } : {},
      delegationDepth,
      ...rawHeader.agentPreset !== void 0 ? { agentPreset: rawHeader.agentPreset } : {}
    }, events: withSubagentIds };
  }, preparedRoot = prepareForPersistence(
    rootSliced.header,
    rootSliced.events,
    newRootId,
    void 0,
    0
  ), preparedSubagents = [];
  for (let sub of orderedSubagents) {
    let subNewId = sessionIdMap.get(sub.log.header.id), rawParent = sub.log.header.parentSession, mappedParent = rawParent ? sessionIdMap.get(rawParent) ?? newRootId : newRootId, cleanedSub = sliceSessionLog(sub.log, {
      stripSeedMarkers: !0,
      overrideIsSeeded: !1,
      overrideCwd: request.workspace.path,
      overrideId: subNewId,
      overrideParentSession: mappedParent,
      overrideDelegationDepth: Math.max(1, sub.log.header.delegationDepth ?? 1)
    });
    preparedSubagents.push(
      prepareForPersistence(
        cleanedSub.header,
        cleanedSub.events,
        subNewId,
        mappedParent,
        Math.max(1, sub.log.header.delegationDepth ?? 1)
      )
    );
  }
  try {
    validateWithDshSession(preparedRoot.header.id, preparedRoot.events, preparedRoot.header, deps.messageProjections);
  } catch (error) {
    throw new ShareImportError(
      "invalid-session",
      `Session log failed DSH validation: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error }
    );
  }
  let validSubagents = [];
  for (let sub of preparedSubagents)
    try {
      validateWithDshSession(sub.header.id, sub.events, sub.header, deps.messageProjections), validSubagents.push(sub);
    } catch (error) {
      warn(`Skipped invalid subagent "${sub.header.id}": ${error instanceof Error ? error.message : String(error)}`);
    }
  let totalWrites = 1 + validSubagents.length, written = 0;
  request.onProgress?.("writing", 0, totalWrites);
  let writeOne = async (log) => {
    await assertWorkspace(), signal.throwIfAborted();
    let handle = await deps.persistence.create(log.header, { signal });
    try {
      log.events.length > 0 && await handle.append(log.events), await handle.flush();
    } finally {
      await handle.close();
    }
    written += 1, request.onProgress?.("writing", written, totalWrites);
  };
  await writeOne(preparedRoot);
  for (let sub of validSubagents)
    await writeOne(sub);
  request.onProgress?.("attaching", 0, 1);
  try {
    await request.workspace.attachSession(newRootId);
  } catch (error) {
    throw new ShareImportError(
      "unknown",
      `Stored session ${newRootId} but failed to attach it to workspace: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error }
    );
  }
  return request.onProgress?.("attaching", 1, 1), {
    sessionId: newRootId,
    title: extractLatestTitle(preparedRoot.events),
    workspaceId: request.workspace.id,
    workspacePath: request.workspace.path,
    turnCount: rootSliced.selectedTurnCount,
    eventCount: preparedRoot.events.length,
    subagentCount: validSubagents.length,
    importedImages,
    importedFiles,
    warnings
  };
}
var NDJSON_HEADERS = {
  "content-type": "application/x-ndjson; charset=utf-8",
  "cache-control": "no-store, no-transform",
  "x-content-type-options": "nosniff"
}, lineEncoder = new TextEncoder();
function encodeNdjsonLine(line) {
  return lineEncoder.encode(`${JSON.stringify(line)}
`);
}
function outcomeResponse(outcome) {
  return new Response(`${JSON.stringify({ type: "outcome", outcome })}
`, {
    status: 200,
    headers: NDJSON_HEADERS
  });
}
async function readBoundedBody(request, maxBytes, signal) {
  let lengthHeader = request.headers.get("content-length");
  if (lengthHeader !== null) {
    let declared = Number(lengthHeader);
    if (Number.isFinite(declared) && declared > maxBytes) {
      await request.body?.cancel();
      return;
    }
  }
  let body = request.body;
  if (!body) return new Uint8Array(0);
  let reader = body.getReader(), chunks = [], total = 0;
  try {
    for (; ; ) {
      signal.throwIfAborted();
      let { done, value } = await reader.read();
      if (done) break;
      if (!(!value || value.byteLength === 0)) {
        if (total += value.byteLength, total > maxBytes) {
          await reader.cancel();
          return;
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }
  let merged = new Uint8Array(total), offset = 0;
  for (let chunk of chunks)
    merged.set(chunk, offset), offset += chunk.byteLength;
  return merged;
}
function createImportUploadRoute(options) {
  let maxUploadBytes = options.maxUploadBytes ?? DEFAULT_MAX_UPLOAD_BYTES, maxEntryBytes = options.maxEntryBytes ?? DEFAULT_MAX_ENTRY_BYTES, maxTitleBytes = options.maxTitleBytes ?? DEFAULT_MAX_TITLE_BYTES;
  return async (request) => {
    if (request.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase() !== "application/octet-stream")
      return new Response("content type must be application/octet-stream", { status: 415 });
    let url = new URL(request.url), workspaceId = url.searchParams.get("workspaceId")?.trim() ?? "";
    if (!workspaceId)
      return new Response("workspaceId query parameter is required", { status: 400 });
    let customTitle = url.searchParams.get("title"), turnsSpec = url.searchParams.get("turns"), claim = options.claim();
    if (!claim)
      return await request.body?.cancel(), outcomeResponse({
        ok: !1,
        error: { reason: "busy", message: "Another session import is currently running." }
      });
    let streaming = !1;
    try {
      let workspace = options.resolveWorkspace(workspaceId);
      if (!workspace)
        return await request.body?.cancel(), outcomeResponse({
          ok: !1,
          error: { reason: "workspace-not-found", message: `Workspace "${workspaceId}" was not found.` }
        });
      let deps = options.createDeps();
      if (!deps)
        return await request.body?.cancel(), outcomeResponse({
          ok: !1,
          error: { reason: "service-unavailable", message: "Required DSH persistence services are unavailable." }
        });
      let cancel = new AbortController(), signal = AbortSignal.any([claim.signal, request.signal, cancel.signal]), archiveBytes = await readBoundedBody(request, maxUploadBytes, signal);
      if (archiveBytes === void 0)
        return outcomeResponse({
          ok: !1,
          error: { reason: "too-large", message: `The uploaded archive exceeds the ${maxUploadBytes}-byte limit.` }
        });
      streaming = !0;
      let open = !0, stream = new ReadableStream({
        start(controller) {
          let send = (line) => {
            open && controller.enqueue(encodeNdjsonLine(line));
          }, close = () => {
            open && (open = !1, controller.close());
          };
          importSessionArchive(
            deps,
            {
              bytes: archiveBytes,
              workspace,
              customTitle,
              turnsSpec,
              limits: { maxUploadBytes, maxEntryBytes, maxTitleBytes },
              onProgress: (stage, done, total) => send({ type: "progress", stage, done, total })
            },
            signal
          ).then(
            (value) => {
              send({ type: "outcome", outcome: { ok: !0, value } }), close();
            },
            (error) => {
              signal.aborted || (error instanceof ShareImportError ? send({
                type: "outcome",
                outcome: { ok: !1, error: { reason: error.reason, message: error.message } }
              }) : (options.onError?.(error), send({
                type: "outcome",
                outcome: {
                  ok: !1,
                  error: {
                    reason: "unknown",
                    message: error instanceof Error ? error.message : String(error)
                  }
                }
              }))), close();
            }
          ).finally(() => {
            claim.release();
          });
        },
        cancel() {
          open = !1, cancel.abort();
        }
      });
      return new Response(stream, { status: 200, headers: NDJSON_HEADERS });
    } finally {
      streaming || claim.release();
    }
  };
}

// packages/modules/share/src/host/rpc.ts
import { Remote, RemoteError, TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";
var MUTATING_ENDPOINTS = /* @__PURE__ */ new Set(["updateSettings"]);
function assertAuthorized(endpoint, peer) {
  if (!MUTATING_ENDPOINTS.has(endpoint) || !peer) return;
  let principalKind = peer?.principal?.kind, interactions = peer?.interactions;
  if (principalKind !== void 0 && principalKind !== "owner")
    throw new RemoteError(
      "share/unauthorized",
      "Only the session owner may modify dsh-share settings.",
      { endpoint }
    );
  if (interactions !== void 0 && interactions !== "answer")
    throw new RemoteError(
      "share/unauthorized",
      "This connection does not have permission to modify dsh-share settings.",
      { endpoint }
    );
}
var _getLimits_dec, _inspectSession_dec, _updateSettings_dec, _getSettings_dec, _call_dec, _a2, _init, ShareRpcService = class extends (_a2 = TypertRemoteService, _call_dec = [Remote], _getSettings_dec = [Remote], _updateSettings_dec = [Remote], _inspectSession_dec = [Remote], _getLimits_dec = [Remote], _a2) {
  constructor(ctx, settingsStore, getExportDeps, limits) {
    super(ctx, "dshShare");
    this.settingsStore = settingsStore;
    this.getExportDeps = getExportDeps;
    this.limits = limits;
    __runInitializers(_init, 5, this);
  }
  async invoke(endpoint, payload = {}, signal) {
    assertAuthorized(endpoint, this.ctx?.invocation?.peer);
    try {
      switch (endpoint) {
        case "getSettings":
          return { settings: await this.settingsStore.load(), limits: this.limits };
        case "updateSettings": {
          let patch = {};
          return typeof payload.interceptNativeDownload == "boolean" && (patch.interceptNativeDownload = payload.interceptNativeDownload), typeof payload.defaultIncludeDescendants == "boolean" && (patch.defaultIncludeDescendants = payload.defaultIncludeDescendants), typeof payload.openAfterImport == "boolean" && (patch.openAfterImport = payload.openAfterImport), typeof payload.titleInFilename == "boolean" && (patch.titleInFilename = payload.titleInFilename), { settings: await this.settingsStore.update(patch), limits: this.limits };
        }
        case "inspectSession": {
          let sessionId = typeof payload.sessionId == "string" ? payload.sessionId.trim() : "";
          if (!sessionId)
            throw new RemoteError("share/invalid", "Missing sessionId.", { endpoint });
          let info = await inspectStoredSession(this.getExportDeps(), sessionId, signal);
          if (!info)
            throw new RemoteError("share/not-found", `Session "${sessionId}" was not found.`, {
              sessionId
            });
          return info;
        }
        case "getLimits":
          return this.limits;
        default:
          throw new RemoteError("share/invalid", `Unknown dshShare endpoint "${endpoint}".`, {
            endpoint
          });
      }
    } catch (error) {
      throw error?.isDSHRemoteError ? error : new RemoteError(
        "share/error",
        error instanceof Error ? error.message : String(error),
        { endpoint },
        { cause: error }
      );
    }
  }
  async call(endpoint, payload, signal) {
    return this.invoke(endpoint, payload, signal);
  }
  async getSettings(payload, signal) {
    return this.invoke("getSettings", payload, signal);
  }
  async updateSettings(payload, signal) {
    return this.invoke("updateSettings", payload, signal);
  }
  async inspectSession(payload, signal) {
    return this.invoke("inspectSession", payload, signal);
  }
  async getLimits(payload, signal) {
    return this.invoke("getLimits", payload, signal);
  }
};
_init = __decoratorStart(_a2), __decorateElement(_init, 1, "call", _call_dec, ShareRpcService), __decorateElement(_init, 1, "getSettings", _getSettings_dec, ShareRpcService), __decorateElement(_init, 1, "updateSettings", _updateSettings_dec, ShareRpcService), __decorateElement(_init, 1, "inspectSession", _inspectSession_dec, ShareRpcService), __decorateElement(_init, 1, "getLimits", _getLimits_dec, ShareRpcService), __decoratorMetadata(_init, ShareRpcService);

// packages/modules/share/src/host/settings.ts
import fs from "node:fs/promises";
import path from "node:path";
function sanitizeShareSettings(raw) {
  if (!raw || typeof raw != "object" || Array.isArray(raw))
    return { ...DEFAULT_SHARE_SETTINGS };
  let obj = raw;
  return {
    interceptNativeDownload: typeof obj.interceptNativeDownload == "boolean" ? obj.interceptNativeDownload : DEFAULT_SHARE_SETTINGS.interceptNativeDownload,
    defaultIncludeDescendants: typeof obj.defaultIncludeDescendants == "boolean" ? obj.defaultIncludeDescendants : DEFAULT_SHARE_SETTINGS.defaultIncludeDescendants,
    openAfterImport: typeof obj.openAfterImport == "boolean" ? obj.openAfterImport : DEFAULT_SHARE_SETTINGS.openAfterImport,
    titleInFilename: typeof obj.titleInFilename == "boolean" ? obj.titleInFilename : DEFAULT_SHARE_SETTINGS.titleInFilename
  };
}
var ShareSettingsStore = class {
  filePath;
  cached = null;
  writeChain = Promise.resolve();
  constructor(dataDir) {
    this.filePath = path.join(dataDir, "settings.json");
  }
  async load() {
    if (this.cached) return { ...this.cached };
    try {
      let text = await fs.readFile(this.filePath, "utf8");
      this.cached = sanitizeShareSettings(JSON.parse(text));
    } catch (error) {
      error?.code !== "ENOENT" ? this.cached = { ...DEFAULT_SHARE_SETTINGS } : this.cached = { ...DEFAULT_SHARE_SETTINGS };
    }
    return { ...this.cached };
  }
  async update(patch) {
    let current = await this.load(), next = sanitizeShareSettings({ ...current, ...patch });
    this.cached = next;
    let write = async () => {
      let dir = path.dirname(this.filePath);
      await fs.mkdir(dir, { recursive: !0 });
      let tmp = `${this.filePath}.tmp-${process.pid}-${Date.now()}`;
      await fs.writeFile(tmp, `${JSON.stringify(next, null, 2)}
`, "utf8"), await fs.rename(tmp, this.filePath);
    };
    return this.writeChain = this.writeChain.then(write, write), await this.writeChain, { ...next };
  }
};

// packages/modules/share/src/host/index.ts
var name = "dsh-share", inject = ["typertGateway"], Config = Schema.object({
  dataDir: Schema.string().default(""),
  compressionLevel: Schema.number().step(1).min(0).max(9).default(DEFAULT_COMPRESSION_LEVEL),
  maxUploadBytes: Schema.natural().min(1).default(DEFAULT_MAX_UPLOAD_BYTES),
  maxEntryBytes: Schema.natural().min(1).default(DEFAULT_MAX_ENTRY_BYTES),
  maxTitleBytes: Schema.natural().min(1).default(DEFAULT_MAX_TITLE_BYTES)
});
function apply(ctx, config = {}) {
  let dataDir = config.dataDir && config.dataDir.trim().length > 0 ? path2.resolve(config.dataDir) : path2.join(resolveDshHome(), "dsh-share"), compressionLevel = config.compressionLevel ?? DEFAULT_COMPRESSION_LEVEL, limits = {
    maxUploadBytes: config.maxUploadBytes ?? DEFAULT_MAX_UPLOAD_BYTES,
    maxEntryBytes: config.maxEntryBytes ?? DEFAULT_MAX_ENTRY_BYTES,
    maxTitleBytes: config.maxTitleBytes ?? DEFAULT_MAX_TITLE_BYTES
  }, settingsStore = new ShareSettingsStore(dataDir), getExportDeps = () => ({
    sessionPersistence: ctx.get?.("sessionPersistence"),
    sessionQuery: ctx.get?.("sessionQuery"),
    attachments: ctx.get?.("attachments"),
    sessions: ctx.get?.("sessions")
  }), getWorkspaceRegistry = () => ctx.get?.("workspaceRegistry"), createImportDeps = () => {
    let persistence = ctx.get?.("sessionPersistence"), registry = getWorkspaceRegistry();
    if (!persistence || !registry) return;
    let sessions = ctx.get?.("sessions");
    return {
      persistence,
      attachments: ctx.get?.("attachments"),
      messageProjections: sessions?.messageProjections,
      workspaceRegistered: (id) => registry.get(id) !== void 0,
      warn: (msg) => ctx.logger?.warn?.(msg)
    };
  }, activeImport, claimImport = () => {
    if (activeImport !== void 0) return;
    let controller = new AbortController(), resolveSettled, settled = new Promise((resolve) => {
      resolveSettled = resolve;
    });
    return activeImport = { controller, settled }, {
      signal: controller.signal,
      release: () => {
        activeImport = void 0, resolveSettled();
      }
    };
  };
  ctx.effect(
    () => async () => {
      activeImport?.controller.abort(), await activeImport?.settled;
    },
    "dsh-share: active import lifecycle"
  );
  let mountHttpRoutes = (scope) => {
    let connection = scope?.get?.("connection") ?? scope?.connection;
    if (!connection?.fetch?.register) return;
    scope.effect(
      () => connection.fetch.register({
        path: SHARE_INSPECT_PATH,
        methods: ["GET"],
        requestBody: "buffered",
        fetch: (request) => handleInspectRoute(getExportDeps(), request)
      }),
      "dsh-share: inspect route"
    ), scope.effect(
      () => connection.fetch.register({
        path: SHARE_EXPORT_PATH,
        methods: ["GET", "HEAD"],
        requestBody: "buffered",
        fetch: async (request) => {
          let settings = await settingsStore.load();
          return handleExportRoute(getExportDeps(), request, settings, compressionLevel);
        }
      }),
      "dsh-share: export route"
    );
    let importRoute = createImportUploadRoute({
      maxUploadBytes: limits.maxUploadBytes,
      maxEntryBytes: limits.maxEntryBytes,
      maxTitleBytes: limits.maxTitleBytes,
      claim: claimImport,
      resolveWorkspace: (id) => getWorkspaceRegistry()?.get(id),
      createDeps: createImportDeps,
      onError: (error) => ctx.logger?.error?.("dsh-share: import failed", error)
    });
    scope.effect(
      () => connection.fetch.register({
        path: SHARE_IMPORT_PATH,
        methods: ["POST"],
        requestBody: "streaming",
        fetch: importRoute
      }),
      "dsh-share: import upload route"
    );
  };
  typeof ctx.inject == "function" ? ctx.inject(["connection"], mountHttpRoutes) : mountHttpRoutes(ctx), new ShareRpcService(ctx, settingsStore, getExportDeps, limits), registerShareCommand(ctx, settingsStore), ctx.logger?.info?.("[dsh-share] active (selective export & native import ready)");
}
export {
  Config,
  ShareImportError,
  ShareSettingsStore,
  apply,
  importSessionArchive,
  inject,
  inspectStoredSession,
  name,
  prepareSelectiveExport,
  sanitizeShareSettings,
  streamSelectiveZip
};
