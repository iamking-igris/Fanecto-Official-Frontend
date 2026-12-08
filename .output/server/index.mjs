globalThis.__nitro_main__ = import.meta.url;
import { a as toEventHandler, c as serve, i as defineLazyEventHandler, n as HTTPError, r as defineHandler, s as NodeResponse, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { i as withoutTrailingSlash, n as joinURL, r as withLeadingSlash, t as decodePath } from "./_libs/ufo.mjs";
import { existsSync, promises, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
//#region node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
//#endregion
//#region #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/favicon.svg": {
		"type": "image/svg+xml",
		"etag": "\"140-rYgUk4WHH2/+Ioj01bXsblNs854\"",
		"mtime": "2026-12-08T20:39:39.507Z",
		"size": 320,
		"path": "../public/favicon.svg"
	},
	"/__grok/icon-180.png": {
		"type": "image/png",
		"etag": "\"834-Xk8vfS0DTFn7ggtkfEduWTcNWGE\"",
		"mtime": "2026-12-08T20:39:39.507Z",
		"size": 2100,
		"path": "../public/__grok/icon-180.png"
	},
	"/brand/icon.jpg": {
		"type": "image/jpeg",
		"etag": "\"5038-isoRO9XOWkXE4rx2qUqGEs5zXEs\"",
		"mtime": "2026-12-08T20:39:39.507Z",
		"size": 20536,
		"path": "../public/brand/icon.jpg"
	},
	"/brand/mark.jpg": {
		"type": "image/jpeg",
		"etag": "\"5038-isoRO9XOWkXE4rx2qUqGEs5zXEs\"",
		"mtime": "2026-12-08T20:39:39.507Z",
		"size": 20536,
		"path": "../public/brand/mark.jpg"
	},
	"/brand/sheet.jpg": {
		"type": "image/jpeg",
		"etag": "\"9d29-7BhjI7yCVVJkHWpJwV2611CBqUY\"",
		"mtime": "2026-12-08T20:39:39.507Z",
		"size": 40233,
		"path": "../public/brand/sheet.jpg"
	},
	"/assets/_id-2tKjIjRD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20dd-RsNRIBE+xW+04Rjh47SkjvRp8+Y\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 8413,
		"path": "../public/assets/_id-2tKjIjRD.js"
	},
	"/og.jpg": {
		"type": "image/jpeg",
		"etag": "\"211db-6B+J/5BcHTix7F8vpMjz0VszhQs\"",
		"mtime": "2026-12-08T20:39:39.507Z",
		"size": 135643,
		"path": "../public/og.jpg"
	},
	"/assets/_id-BpjTlYcR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"143-W5wePZ+GpqpSAxbqzIgjFUvsfCo\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 323,
		"path": "../public/assets/_id-BpjTlYcR.js"
	},
	"/assets/_id-CZPRQwMT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5c6b-YWa+QV1D4Rjgweh9t4ombybMGsM\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 23659,
		"path": "../public/assets/_id-CZPRQwMT.js"
	},
	"/assets/_id-D6TZSQbX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19fb-eZDlk9keqB/ptjTsH1H77TwQKtw\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 6651,
		"path": "../public/assets/_id-D6TZSQbX.js"
	},
	"/assets/_id-DO36S208.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4372-gRp3n3eMKiZwsEt/6nIgIFtTOPs\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 17266,
		"path": "../public/assets/_id-DO36S208.js"
	},
	"/assets/_id-DaJUgf0s.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"143-fs8/u01X4Zv6DYEY/SiAq6+jls8\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 323,
		"path": "../public/assets/_id-DaJUgf0s.js"
	},
	"/assets/_id-VGw8e9A3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4f25-ixzrO7wrDUjBDDPTYvMdcIyns5w\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 20261,
		"path": "../public/assets/_id-VGw8e9A3.js"
	},
	"/assets/_id-pDFd026i.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"149-xxEqXZHnMihroJwUdBAtpGYa8Ok\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 329,
		"path": "../public/assets/_id-pDFd026i.js"
	},
	"/assets/about-B7hZ_vZ_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"928-Ey04JYi9rQV6R5JcnRmItH/ZPtc\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 2344,
		"path": "../public/assets/about-B7hZ_vZ_.js"
	},
	"/assets/admin-RexkLC01.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"80a-mISNC1ZkIt6huKzEloSe2oNn8b4\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 2058,
		"path": "../public/assets/admin-RexkLC01.js"
	},
	"/assets/agent-BS6fZ48M.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a6c-wbeokYl/nbjPuf8yCgxfDbspaPw\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 2668,
		"path": "../public/assets/agent-BS6fZ48M.js"
	},
	"/assets/agents-kB55W124.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7f3-onBoYcRW2SUX5qV9+TMK5hADB0c\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 2035,
		"path": "../public/assets/agents-kB55W124.js"
	},
	"/assets/agreement-view-DKMsNrbV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2221-iWOn8AgqGrrS/2n2RtBfgOfnkJY\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 8737,
		"path": "../public/assets/agreement-view-DKMsNrbV.js"
	},
	"/assets/agreements-2lOMwEgg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f0-Bi1jgeEaLN8yJ3wGF1ieZEdskyg\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 240,
		"path": "../public/assets/agreements-2lOMwEgg.js"
	},
	"/assets/agreements-C8JyBVvK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f6-T7PczbkGJc9Zs1PF3lRsS4AMLgg\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 246,
		"path": "../public/assets/agreements-C8JyBVvK.js"
	},
	"/assets/agreements-KjJSIb0J.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f0-Y2vxp6uhyeARMnIXZ8zTrEWv0x0\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 240,
		"path": "../public/assets/agreements-KjJSIb0J.js"
	},
	"/assets/app-shell-CwmlB2pu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4009-SxbT4442PCIo0zpySXgOGS8sbFg\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 16393,
		"path": "../public/assets/app-shell-CwmlB2pu.js"
	},
	"/assets/audit-logs-v2Km09We.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"454-/lnu3Qlx9ooEGbFDGWcdo/98dFU\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 1108,
		"path": "../public/assets/audit-logs-v2Km09We.js"
	},
	"/assets/availability-BFbZ_g8G.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"52b-Ync2LTAMaNRI6YK5gu7v5FBG/30\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 1323,
		"path": "../public/assets/availability-BFbZ_g8G.js"
	},
	"/assets/availability-CqWbsBEw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3844-jbmaow7QW2gLxv6v+kHPEYUhUkY\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 14404,
		"path": "../public/assets/availability-CqWbsBEw.js"
	},
	"/assets/badge-BTOCpJd3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"390-yY3GUEBZLH2BluHHjS07WY5+kZo\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 912,
		"path": "../public/assets/badge-BTOCpJd3.js"
	},
	"/assets/badges-BU5YbCPW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4ab-+mQLnXjB+/keGcjvPqkNShCvVD0\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 1195,
		"path": "../public/assets/badges-BU5YbCPW.js"
	},
	"/assets/callback-BAAw2_p7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7ab-R5K7m0FurJ0kmbDmDVfchsBGNQw\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 1963,
		"path": "../public/assets/callback-BAAw2_p7.js"
	},
	"/assets/card-CVR0Lpin.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e3-r1DRTmJq48sOFNxZ4F+Mad4UPvc\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 227,
		"path": "../public/assets/card-CVR0Lpin.js"
	},
	"/assets/checkbox-V7H2XoHo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1167-hoA4dz51lWZ675nvH2+0zOZoa7g\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 4455,
		"path": "../public/assets/checkbox-V7H2XoHo.js"
	},
	"/assets/checkout-panel-00mDfWxv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"447-e6AtU+HUsNY+jopgS8h2PEqb1Sg\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 1095,
		"path": "../public/assets/checkout-panel-00mDfWxv.js"
	},
	"/assets/chevron-left-x-iF4Tud.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-tLTa2w3VLYjzfAxMCAMwcrjyI9E\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 130,
		"path": "../public/assets/chevron-left-x-iF4Tud.js"
	},
	"/assets/circle-check-BZ9OUQc0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b2-7uLErHqRaSKQRuXbU6Om76GxTXA\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 178,
		"path": "../public/assets/circle-check-BZ9OUQc0.js"
	},
	"/assets/contact-Bfm6ZfAy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8c6-lzgUdtt6vvEHLdOz/TgxY6YwD4E\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 2246,
		"path": "../public/assets/contact-Bfm6ZfAy.js"
	},
	"/assets/contracts-A0LNlBdt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e28-1LxduE248u363lk3fzwm4fPhGWw\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 11816,
		"path": "../public/assets/contracts-A0LNlBdt.js"
	},
	"/assets/createLucideIcon-Bec-22V4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"49c-McPiEdP2QDOR9v+VDW2PD44sZZ8\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 1180,
		"path": "../public/assets/createLucideIcon-Bec-22V4.js"
	},
	"/assets/dashboard-DmKEcGrn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"409b-fAyNSwCap1RP9/Z/U1Cyf2+k5HY\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 16539,
		"path": "../public/assets/dashboard-DmKEcGrn.js"
	},
	"/assets/dashboard-JtYegKAm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"294d-u3XgQUjyfZQShV/S09LbQ8afkjs\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 10573,
		"path": "../public/assets/dashboard-JtYegKAm.js"
	},
	"/assets/dialog-pwXuc38V.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"72e-DPNxdmSipeQXFD5CFJISCNWPnq8\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 1838,
		"path": "../public/assets/dialog-pwXuc38V.js"
	},
	"/assets/dist-BhZcnK0n.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7a86-WEqpgUJVeV2D+iUDvnGZZkMwKAk\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 31366,
		"path": "../public/assets/dist-BhZcnK0n.js"
	},
	"/assets/dist-CeihpYOd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d29-5hTxl6HM055w/QXPka3moTllPO4\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 7465,
		"path": "../public/assets/dist-CeihpYOd.js"
	},
	"/assets/dist-D8Wfxh48.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c-jFZvDM3G/vRQzi+d6tOFFCbMspo\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 156,
		"path": "../public/assets/dist-D8Wfxh48.js"
	},
	"/assets/dist-Db98fsco.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"120-1WYfJ7oJA2K/c+VLhcABQ9EGNLA\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 288,
		"path": "../public/assets/dist-Db98fsco.js"
	},
	"/assets/dist-Dka8DRn1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10fb-+dIEwmJOEmXqdQax6ttpEugbhAI\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 4347,
		"path": "../public/assets/dist-Dka8DRn1.js"
	},
	"/assets/dist-xMayisMN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1be0-SWsDLQJ4lLsPQrLW+blExc2lhp4\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 7136,
		"path": "../public/assets/dist-xMayisMN.js"
	},
	"/assets/earnings-G9i7u1c6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"eeb-byvCSLvynkvdiO427MW9yj0SRoc\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 3819,
		"path": "../public/assets/earnings-G9i7u1c6.js"
	},
	"/assets/empty-state-BUItJQJl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1c0-g+AKJ9xYdj5eEkhgUvAgoKN0IMg\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 448,
		"path": "../public/assets/empty-state-BUItJQJl.js"
	},
	"/assets/eye-De9_PaoX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"100-2+34C/2mcLQ9ypuGRIL519Z2BIY\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 256,
		"path": "../public/assets/eye-De9_PaoX.js"
	},
	"/assets/faq-CmQDssQ2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b05-BOQy8/nqGg/ukhLDxAJoCbNOLt4\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 2821,
		"path": "../public/assets/faq-CmQDssQ2.js"
	},
	"/assets/forgot-password-BYjyI7cl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"462-JXOnqCxpiC+kLDed3OLXd7pcA60\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 1122,
		"path": "../public/assets/forgot-password-BYjyI7cl.js"
	},
	"/assets/handshake-DVOCfVmR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1be-UrTZ6OouqqczLif4eJDjv0iaFZw\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 446,
		"path": "../public/assets/handshake-DVOCfVmR.js"
	},
	"/assets/heart-B57vPVoL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f5-aD7m/NuTlKBQYbFkorEDHBKIvyA\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 245,
		"path": "../public/assets/heart-B57vPVoL.js"
	},
	"/assets/help-DNR15Vly.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ffe-VSrrv3ttWGLMt5LL77iKp0U9teY\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 4094,
		"path": "../public/assets/help-DNR15Vly.js"
	},
	"/assets/how-it-works-Dkt4gZs3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1390-Vnn2YSWCwTd3CjxWFwfa3Qkh8EE\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 5008,
		"path": "../public/assets/how-it-works-Dkt4gZs3.js"
	},
	"/assets/inbox-B2pagMYb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dcf1-iG7jBVNCgvhIVweWctOT6IFvac4\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 56561,
		"path": "../public/assets/inbox-B2pagMYb.js"
	},
	"/assets/inspection-earnings-P82gUcKL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6fd-PsLdhAY+SXslbCjQiNyrkfgcgys\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 1789,
		"path": "../public/assets/inspection-earnings-P82gUcKL.js"
	},
	"/assets/input-DmrX34Pi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"245-mJ2kgi14KbapIHuubEvEiyxGy90\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 581,
		"path": "../public/assets/input-DmrX34Pi.js"
	},
	"/assets/inspection-status-banners-DhaXIrdQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a17-jhwuLXST61a38pZ5DFrCcXbzlmg\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 2583,
		"path": "../public/assets/inspection-status-banners-DhaXIrdQ.js"
	},
	"/assets/inspections-C4SWq0_I.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b20-i8M/LxPOJf4An4umUe10a9am/M4\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 2848,
		"path": "../public/assets/inspections-C4SWq0_I.js"
	},
	"/assets/inspections-CEr5D8XQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4d8-k0nUkcKiE8BfqqXWWF+8s4mO6ys\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 1240,
		"path": "../public/assets/inspections-CEr5D8XQ.js"
	},
	"/assets/inspections-ChMEibf5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1780-3GWrtS68IiVJGL4jfD39AeCVdk0\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 6016,
		"path": "../public/assets/inspections-ChMEibf5.js"
	},
	"/assets/inspections-CzK4KrpE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4c0a-rxTyEuOBo+3EVsTpl0nFcA1DDvg\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 19466,
		"path": "../public/assets/inspections-CzK4KrpE.js"
	},
	"/assets/inspections-DwkQnKNu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"191c-4Gfzo9BgW4aGeYchnyiqF+8s8HU\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 6428,
		"path": "../public/assets/inspections-DwkQnKNu.js"
	},
	"/assets/inspector-availability-CR61cGhn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"89a-EWr3llTBvcI4bCbpoMDLaCQuSes\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 2202,
		"path": "../public/assets/inspector-availability-CR61cGhn.js"
	},
	"/assets/inspector-onboarding-C_uR8sjy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"aaf-X8b1E9shQKuNhqoOOTrklCzZ+A4\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 2735,
		"path": "../public/assets/inspector-onboarding-C_uR8sjy.js"
	},
	"/assets/inspector-stats-COtbElCU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82b-ejhsD2kp/svmh5nFKHIjUUlzomA\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 2091,
		"path": "../public/assets/inspector-stats-COtbElCU.js"
	},
	"/assets/kit-AdSOOguk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7c6-1yUyCkI0Y9/3phGSWuye+qrW2G0\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 1990,
		"path": "../public/assets/kit-AdSOOguk.js"
	},
	"/assets/label-CfZvNEE6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24c-A2Pg14nAkWdiBp264TIO7We7hfI\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 588,
		"path": "../public/assets/label-CfZvNEE6.js"
	},
	"/assets/leads-BGn8jmBU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"567-dFUjIJugo5JWGcJQFaDZ4ZGuDi4\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 1383,
		"path": "../public/assets/leads-BGn8jmBU.js"
	},
	"/assets/landlord-CmfJAqSS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"af3-Z74YE4LoLNQf0DmQCybTGF/4eUo\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 2803,
		"path": "../public/assets/landlord-CmfJAqSS.js"
	},
	"/assets/listing-wizard-FIGGrt6N.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3459-nohwM00BY4sQ0Sdnt8q5B9uRCaw\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 13401,
		"path": "../public/assets/listing-wizard-FIGGrt6N.js"
	},
	"/assets/login-CZAGtKYG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11b4-j04VrwcGxr+NXzDcOasKQURS4Ok\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 4532,
		"path": "../public/assets/login-CZAGtKYG.js"
	},
	"/assets/map-pin-CtBKLwqd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"103-VMfGKALRwT1y9eBxHiZ1lqQlxJk\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 259,
		"path": "../public/assets/map-pin-CtBKLwqd.js"
	},
	"/assets/index-O9-T_t6U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"74987-7IB4AQOgFU2agRVesu9XMaaP3BA\"",
		"mtime": "2026-12-08T20:39:35.155Z",
		"size": 477575,
		"path": "../public/assets/index-O9-T_t6U.js"
	},
	"/assets/messages-BMhEiIFk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"138-w4TA7Ckf72l8nXQDTqX3buT4rzs\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 312,
		"path": "../public/assets/messages-BMhEiIFk.js"
	},
	"/assets/messages-C_W2_n69.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14b-S/f1CPROfKA60d4Sc8MtPTipvcA\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 331,
		"path": "../public/assets/messages-C_W2_n69.js"
	},
	"/assets/messages-DIgV8v1U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"130-HnLoTjGJRDbfxnaUYvtAfLT38dk\"",
		"mtime": "2026-12-08T20:39:35.159Z",
		"size": 304,
		"path": "../public/assets/messages-DIgV8v1U.js"
	},
	"/assets/messages-DNMxdNto.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12d-Dn6iE4QGhpphju7Um9oHTJqzfX4\"",
		"mtime": "2026-12-08T20:39:35.187Z",
		"size": 301,
		"path": "../public/assets/messages-DNMxdNto.js"
	},
	"/assets/new-166ME7Tk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21f8-hRWLcKRv3PJsLXUFLQ0Kz/roNAY\"",
		"mtime": "2026-12-08T20:39:35.187Z",
		"size": 8696,
		"path": "../public/assets/new-166ME7Tk.js"
	},
	"/assets/new-CFhNfNKm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"eb-Vr6U4Nu0T8yrl34K9Nn+Pg1J6TA\"",
		"mtime": "2026-12-08T20:39:35.187Z",
		"size": 235,
		"path": "../public/assets/new-CFhNfNKm.js"
	},
	"/assets/new-5S-J7bJZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f1-EQPFb1w4L+wOuHraT6k1KG/RjZw\"",
		"mtime": "2026-12-08T20:39:35.187Z",
		"size": 241,
		"path": "../public/assets/new-5S-J7bJZ.js"
	},
	"/assets/page-header-CM94q3pC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2d1-/C8FJqBDcFl0fL6xKLefPdCLFWQ\"",
		"mtime": "2026-12-08T20:39:35.187Z",
		"size": 721,
		"path": "../public/assets/page-header-CM94q3pC.js"
	},
	"/assets/payment-pending-CT2Ay5JK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"27c-lALjDdXXVVGw1uwPnr51KPmd8V8\"",
		"mtime": "2026-12-08T20:39:35.187Z",
		"size": 636,
		"path": "../public/assets/payment-pending-CT2Ay5JK.js"
	},
	"/assets/payments-BT5MO6_t.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"53f-iZVlmhW+hsxy0GqxhIQJ0NN7ueQ\"",
		"mtime": "2026-12-08T20:39:35.187Z",
		"size": 1343,
		"path": "../public/assets/payments-BT5MO6_t.js"
	},
	"/assets/payments-C-cMUu_Q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1558-MXQYC5yR7kSqGS5vcxwtvF9MrT8\"",
		"mtime": "2026-12-08T20:39:35.187Z",
		"size": 5464,
		"path": "../public/assets/payments-C-cMUu_Q.js"
	},
	"/assets/payments-DWEK_4aX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ada-ml1kAwKryoteS1fa+Nta6s5y2HA\"",
		"mtime": "2026-12-08T20:39:35.187Z",
		"size": 15066,
		"path": "../public/assets/payments-DWEK_4aX.js"
	},
	"/assets/payments-H1_4YilV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"610-4D6K158Q2GmbzdkEgIqbdNPBnoU\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1552,
		"path": "../public/assets/payments-H1_4YilV.js"
	},
	"/assets/payouts-B9FcJBsZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d9e-xKbck8WuW+XhboHmymEhdoYUSlw\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 7582,
		"path": "../public/assets/payouts-B9FcJBsZ.js"
	},
	"/assets/preload-helper-BMf4CkW2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1588-Rnpp7Cgmn9lvWKPwI7Nx0qi2o1M\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 5512,
		"path": "../public/assets/preload-helper-BMf4CkW2.js"
	},
	"/assets/pricing-BhegbtKv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f25-YQW714igBeR3koHy0rNBpcjUips\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 3877,
		"path": "../public/assets/pricing-BhegbtKv.js"
	},
	"/assets/privacy-Bbjqs-lL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"942-2WAyn+oGrMmtejPeM6+l+4QG0Zc\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 2370,
		"path": "../public/assets/privacy-Bbjqs-lL.js"
	},
	"/assets/profile-77XksNGj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"de-GRlJmpYQdYW7lzLVjALv93JYR2Y\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 222,
		"path": "../public/assets/profile-77XksNGj.js"
	},
	"/assets/profile-BDHsttim.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f6-07zp5uSLWZa7GIMA7T7xmZLGGv0\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 246,
		"path": "../public/assets/profile-BDHsttim.js"
	},
	"/assets/profile-XL-EpqUU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e2-wgLdobmmCU4aLMj1fOj4/fGhI28\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 226,
		"path": "../public/assets/profile-XL-EpqUU.js"
	},
	"/assets/profile-C8SMjk-y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e1-OfkMWDqc76vF3p5J8s73ryOk3X0\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 225,
		"path": "../public/assets/profile-C8SMjk-y.js"
	},
	"/assets/profile-panel-enpjR_QU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"23e7-S05gV2t76JZJjoWEvECUP5+rhFs\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 9191,
		"path": "../public/assets/profile-panel-enpjR_QU.js"
	},
	"/assets/properties-B0jZkj4B.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16bd-1lQHzscsIQgXTkuWX/eBtXDrKIQ\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 5821,
		"path": "../public/assets/properties-B0jZkj4B.js"
	},
	"/assets/properties-BMe464-v.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4af-CULAnDwwdVezFFNt3wuEHAkzEAY\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1199,
		"path": "../public/assets/properties-BMe464-v.js"
	},
	"/assets/properties-C0pzcpFN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"162c-qvvq9pr1SZ0tShwq3pDQgWAjnRM\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 5676,
		"path": "../public/assets/properties-C0pzcpFN.js"
	},
	"/assets/properties-DNm1KqaE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6d3-TvrktAapfA/4sTwZK4+roJpefTc\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1747,
		"path": "../public/assets/properties-DNm1KqaE.js"
	},
	"/assets/property-card-CnQ3uJx6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b3e-jpzKoQn4FOmfGFHe7qHK1Bc0Z1E\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 2878,
		"path": "../public/assets/property-card-CnQ3uJx6.js"
	},
	"/assets/reason-dialog-BotemCCi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"39f-ZkcpocVKRmyUwAEU4VEZCkRID8c\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 927,
		"path": "../public/assets/reason-dialog-BotemCCi.js"
	},
	"/assets/register-C9pNt3Sq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13fe-cfUTN4R1rELjvvfwhPNjPeGs9k0\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 5118,
		"path": "../public/assets/register-C9pNt3Sq.js"
	},
	"/assets/reports-8egpEn1t.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5c6-ogx/FGXGNrFaz1spCT9U346eQfs\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1478,
		"path": "../public/assets/reports-8egpEn1t.js"
	},
	"/assets/reports-DvXIetlc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"675-5c74Wwv3T6e0QTnczAjmB6I2k0E\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1653,
		"path": "../public/assets/reports-DvXIetlc.js"
	},
	"/assets/reviews-BivJpHZO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"50a-ChH4AfbnOHspgzZUdEF7GA+u1JA\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1290,
		"path": "../public/assets/reviews-BivJpHZO.js"
	},
	"/assets/role-gate-OEAmiuI4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3fa-zNbBozP8zwXDaiMNFZ0ANUdO3Jk\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1018,
		"path": "../public/assets/role-gate-OEAmiuI4.js"
	},
	"/assets/roommates-CRvlJmjH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24cf-beEsVv7ZsJGQRoUE5ec97bhBJd8\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 9423,
		"path": "../public/assets/roommates-CRvlJmjH.js"
	},
	"/assets/root-DLTE-HSj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20-vSYConOtSP6ciwr9zKsPixNwWmc\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 32,
		"path": "../public/assets/root-DLTE-HSj.js"
	},
	"/assets/saved-DOaifC70.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"434-LJIdMWV9SPwLb3dlGyJCb5O5F7A\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1076,
		"path": "../public/assets/saved-DOaifC70.js"
	},
	"/assets/routes-Cy7_1MbL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3dcd-169LzsuT2ID5cVkiq2JGsIa2b1I\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 15821,
		"path": "../public/assets/routes-Cy7_1MbL.js"
	},
	"/assets/schemas-BsB4rEEw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"149cf-f1ooOqegK1kbNxUIzutmznAvPHU\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 84431,
		"path": "../public/assets/schemas-BsB4rEEw.js"
	},
	"/assets/select-D3DnNE-n.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"48b8-Tam+wne+KA2FzeQYu7V/KSJ3siE\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 18616,
		"path": "../public/assets/select-D3DnNE-n.js"
	},
	"/assets/settings-B0tkG1tx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"678-qdUjLK6iYs6CRcxi5d7zzWT1aK0\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1656,
		"path": "../public/assets/settings-B0tkG1tx.js"
	},
	"/assets/settings-akOIgaBU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15b-1tJNj3QVFc3k21gaBUtkBfpY6HI\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 347,
		"path": "../public/assets/settings-akOIgaBU.js"
	},
	"/assets/settings-ui-4krkori9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7c5-sH4o1S0h5MoXF9phU9d2UM51w90\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1989,
		"path": "../public/assets/settings-ui-4krkori9.js"
	},
	"/assets/settings.account-mr1mBZK7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9b9-1AcFeLhGgNHeDA9snz6u7Vad4RM\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 2489,
		"path": "../public/assets/settings.account-mr1mBZK7.js"
	},
	"/assets/settings.index-Cp_rQzxk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a0f-SHsW+gioLJNTytmkW5CSHMmHKiY\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 2575,
		"path": "../public/assets/settings.index-Cp_rQzxk.js"
	},
	"/assets/settings.legal-B_ng99Hc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"388-BVa2pkdG3dHEudK7t2T7mAnHlVo\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 904,
		"path": "../public/assets/settings.legal-B_ng99Hc.js"
	},
	"/assets/settings.notifications-C4PjeAH0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"56f-5z/46sLb0eoyzFcV+bDdDyaOy+8\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1391,
		"path": "../public/assets/settings.notifications-C4PjeAH0.js"
	},
	"/assets/settings.security-C2MroIsP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f27-f2kw1+C9x5IBuMtmAr/fjck10Mg\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 3879,
		"path": "../public/assets/settings.security-C2MroIsP.js"
	},
	"/assets/settings.verification-BsZkHsH6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b0e-KVfzROOdgQFC+Z6/LHpz1xZtE/o\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 2830,
		"path": "../public/assets/settings.verification-BsZkHsH6.js"
	},
	"/assets/shield-BAsiLNxZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"110-k/g5PCnPM6vci7hSe6H5uiSnGsE\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 272,
		"path": "../public/assets/shield-BAsiLNxZ.js"
	},
	"/assets/shield-check-CBDNpgEZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"140-wm3T1BWmvTODo2djpUabrbcjNK4\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 320,
		"path": "../public/assets/shield-check-CBDNpgEZ.js"
	},
	"/assets/smart-shell-C09iV-4y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11f-gwiDLRsMpFAW9uRXg6woa5aTfBc\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 287,
		"path": "../public/assets/smart-shell-C09iV-4y.js"
	},
	"/assets/stars-BISiuaq1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"424-bSdRKlq8iSqzdsUy2bKGPZHhtFA\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1060,
		"path": "../public/assets/stars-BISiuaq1.js"
	},
	"/assets/status-pill-Cf6TsVob.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"478-czxOUUcHiOWVJieL8s9G/1YJiHE\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1144,
		"path": "../public/assets/status-pill-Cf6TsVob.js"
	},
	"/assets/styles-foRDbPyo.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"12cd4-3SnnrN+J7IlpOIRFXZfB0Iej2c0\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 77012,
		"path": "../public/assets/styles-foRDbPyo.css"
	},
	"/assets/support-1KQqHqU9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1cf3-kE9fg56b7fxPKuJ15LyloD2NjN0\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 7411,
		"path": "../public/assets/support-1KQqHqU9.js"
	},
	"/assets/suspensions-C3a7mjFg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"46a-PxNEMIhNYx2m8S1fR+dsu3w4c/E\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 1130,
		"path": "../public/assets/suspensions-C3a7mjFg.js"
	},
	"/assets/switch-qdU37QR4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1017-Mi5ZFk9d/fTVUsNAXd/ZeGA9pZM\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 4119,
		"path": "../public/assets/switch-qdU37QR4.js"
	},
	"/assets/terms-BbmrTKBm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ddf-mMI2lW9sdJFiK+HX9G/gIY5jRvk\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 3551,
		"path": "../public/assets/terms-BbmrTKBm.js"
	},
	"/assets/textarea-BxPQmGcj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1df-5MTNClqugWTqfEql2wb1dnhuQ6E\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 479,
		"path": "../public/assets/textarea-BxPQmGcj.js"
	},
	"/assets/types-Cy5FF-qd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"be-N5fYcJHk1DBVKrDD9F/OuFKOkGE\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 190,
		"path": "../public/assets/types-Cy5FF-qd.js"
	},
	"/assets/useMatch-BzSafMpF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"225-MyprlYRAwAySaT7Cirq5/iVE1ZQ\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 549,
		"path": "../public/assets/useMatch-BzSafMpF.js"
	},
	"/assets/useNavigate-Chqo5K6z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b9-w+OFiLfJF6/pZX11x9AyFK7OVZQ\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 185,
		"path": "../public/assets/useNavigate-Chqo5K6z.js"
	},
	"/assets/users-Cw_BifWC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29c-WGVU8HbDl4FQ1VQs95QRMIz9BRE\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 668,
		"path": "../public/assets/users-Cw_BifWC.js"
	},
	"/assets/users-DBaMCU8V.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b52-7tSXcvDKzPP5Q1pJWNq4DxlIc6I\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 2898,
		"path": "../public/assets/users-DBaMCU8V.js"
	},
	"/assets/utils-BiHmVkQD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ba76-J0tgCoDd9FMJzaSvqYwGdL4bOM4\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 47734,
		"path": "../public/assets/utils-BiHmVkQD.js"
	},
	"/assets/verification-BVcBAay5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e3-a2+b0gvuvI50myN8zctpqo8BeXs\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 227,
		"path": "../public/assets/verification-BVcBAay5.js"
	},
	"/assets/verification-CDSjKhxD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"978-hHNdqT70m9fWRDe1/xZrpOCQJss\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 2424,
		"path": "../public/assets/verification-CDSjKhxD.js"
	},
	"/assets/verification-D_nQM4Da.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e6-MXbXdk1YasgeIuy29kKIuWer3d0\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 230,
		"path": "../public/assets/verification-D_nQM4Da.js"
	},
	"/assets/verification-panel-Biopb9ai.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"900-lL4AN93ZdnQK8DpgaFI8+lznnRU\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 2304,
		"path": "../public/assets/verification-panel-Biopb9ai.js"
	},
	"/assets/wallet-CLp18vO7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20a-fuCuhBd8f3uhFQpdfPMAuaxsryI\"",
		"mtime": "2026-12-08T20:39:35.199Z",
		"size": 522,
		"path": "../public/assets/wallet-CLp18vO7.js"
	},
	"/__grok/install/styles.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1a3d-VUsWOMAheo1/P30EqU5qaIkyvIQ\"",
		"mtime": "2026-12-08T20:39:39.507Z",
		"size": 6717,
		"path": "../public/__grok/install/styles.css"
	},
	"/__grok/install/assets/homescreen/glass-puzzle.svg": {
		"type": "image/svg+xml",
		"etag": "\"713-AP2wG8KChAGjse1Fn+f/+vDN+sQ\"",
		"mtime": "2026-12-08T20:39:39.507Z",
		"size": 1811,
		"path": "../public/__grok/install/assets/homescreen/glass-puzzle.svg"
	},
	"/__grok/install/assets/homescreen/glass-share.svg": {
		"type": "image/svg+xml",
		"etag": "\"954-jb3ATcKjqgMOYrA/4w1v21j0Jvg\"",
		"mtime": "2026-12-08T20:39:39.507Z",
		"size": 2388,
		"path": "../public/__grok/install/assets/homescreen/glass-share.svg"
	},
	"/__grok/install/assets/homescreen/logo-grok.svg": {
		"type": "image/svg+xml",
		"etag": "\"423-5mXO+yh9KW40jM3to5JlWPhxNK8\"",
		"mtime": "2026-12-08T20:39:39.507Z",
		"size": 1059,
		"path": "../public/__grok/install/assets/homescreen/logo-grok.svg"
	},
	"/__grok/install/assets/homescreen/ob-ipad.png": {
		"type": "image/png",
		"etag": "\"18dd3-wlRwrpmBImStuiu+4poVz7ANin4\"",
		"mtime": "2026-12-08T20:39:39.507Z",
		"size": 101843,
		"path": "../public/__grok/install/assets/homescreen/ob-ipad.png"
	},
	"/__grok/install/assets/homescreen/ob-phone.png": {
		"type": "image/png",
		"etag": "\"194bc-oZradWHIHO68q2glHU0Gk5ttpWA\"",
		"mtime": "2026-12-08T20:39:39.507Z",
		"size": 103612,
		"path": "../public/__grok/install/assets/homescreen/ob-phone.png"
	},
	"/__grok/install/assets/homescreen/plus.svg": {
		"type": "image/svg+xml",
		"etag": "\"961-sSBPunx/13vbMNAlPxb7UeO3l3A\"",
		"mtime": "2026-12-08T20:39:39.507Z",
		"size": 2401,
		"path": "../public/__grok/install/assets/homescreen/plus.svg"
	}
};
//#endregion
//#region #nitro/virtual/public-assets-node
function readAsset(id) {
	const serverDir = dirname(fileURLToPath(globalThis.__nitro_main__));
	return promises.readFile(resolve(serverDir, public_assets_data_default[id].path));
}
//#endregion
//#region #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
function getAsset(id) {
	return public_assets_data_default[id];
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/static.mjs
var METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
var EncodingMap = {
	gzip: ".gz",
	br: ".br",
	zstd: ".zst"
};
var static_default = defineHandler((event) => {
	if (event.req.method && !METHODS.has(event.req.method)) return;
	let id = decodePath(withLeadingSlash(withoutTrailingSlash(event.url.pathname)));
	let asset;
	const encodings = [...(event.req.headers.get("accept-encoding") || "").split(",").map((e) => EncodingMap[e.trim()]).filter(Boolean).sort(), ""];
	for (const encoding of encodings) for (const _id of [id + encoding, joinURL(id, "index.html" + encoding)]) {
		const _asset = getAsset(_id);
		if (_asset) {
			asset = _asset;
			id = _id;
			break;
		}
	}
	if (!asset) {
		if (isPublicAssetURL(id)) {
			event.res.headers.delete("Cache-Control");
			throw new HTTPError({ status: 404 });
		}
		return;
	}
	if (encodings.length > 1) event.res.headers.append("Vary", "Accept-Encoding");
	if (event.req.headers.get("if-none-match") === asset.etag) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	const ifModifiedSinceH = event.req.headers.get("if-modified-since");
	const mtimeDate = new Date(asset.mtime);
	if (ifModifiedSinceH && asset.mtime && new Date(ifModifiedSinceH) >= mtimeDate) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	if (asset.type) event.res.headers.set("Content-Type", asset.type);
	if (asset.etag && !event.res.headers.has("ETag")) event.res.headers.set("ETag", asset.etag);
	if (asset.mtime && !event.res.headers.has("Last-Modified")) event.res.headers.set("Last-Modified", mtimeDate.toUTCString());
	if (asset.encoding && !event.res.headers.has("Content-Encoding")) event.res.headers.set("Content-Encoding", asset.encoding);
	if (asset.size > 0 && !event.res.headers.has("Content-Length")) event.res.headers.set("Content-Length", asset.size.toString());
	return readAsset(id);
});
//#endregion
//#region scripts/install-page.html?raw
var install_page_default = "<!DOCTYPE html>\n<html lang=\"en\" class=\"device-desktop\">\n  <head>\n    <meta charset=\"utf-8\" />\n    <meta\n      name=\"viewport\"\n      content=\"width=device-width, initial-scale=1, viewport-fit=cover\"\n    />\n    <meta name=\"color-scheme\" content=\"dark\" />\n    <meta name=\"theme-color\" content=\"#000000\" />\n    <meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black\" />\n    <meta name=\"apple-mobile-web-app-title\" content=\"{{APP_NAME}}\" />\n    <title>Add {{APP_NAME}} to your Home Screen</title>\n    <link rel=\"manifest\" href=\"/__grok/manifest.webmanifest\" />\n    <link rel=\"apple-touch-icon\" href=\"/__grok/icon-180.png\" />\n    <link rel=\"stylesheet\" href=\"/__grok/install/styles.css\" />\n    <script>\n      (function () {\n        var ua = navigator.userAgent || \"\";\n        var touch = navigator.maxTouchPoints || 0;\n        var isiPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1);\n        var isiPhone = /iPhone|iPod/.test(ua);\n        var isIOS = isiPhone || isiPad;\n        var isAndroid = /Android/i.test(ua);\n        var isAndroidPhone = isAndroid && /Mobile/i.test(ua);\n        var isAndroidTablet = isAndroid && !/Mobile/i.test(ua);\n        var minSide = Math.min(screen.width || 0, screen.height || 0);\n        var maxSide = Math.max(screen.width || 0, screen.height || 0);\n\n        var type = \"desktop\";\n        if (isiPhone) type = \"phone\";\n        else if (isiPad || isAndroidTablet) type = \"tablet\";\n        else if (isAndroidPhone) type = \"phone\";\n        else if (touch > 0 && minSide > 0 && minSide <= 500) type = \"phone\";\n        else if (touch > 0 && minSide > 500 && maxSide <= 1400) type = \"tablet\";\n\n        var iosMajor = null;\n        var osToken = null;\n        var safariToken = null;\n        var iphoneOs = ua.match(/iPhone OS (\\d+)[._]/);\n        var ipadOs = ua.match(/CPU OS (\\d+)[._](\\d+) like Mac OS X/);\n        var safariVer = ua.match(/Version\\/(\\d+)[._]/);\n        if (iphoneOs) osToken = parseInt(iphoneOs[1], 10);\n        else if (ipadOs) osToken = parseInt(ipadOs[1], 10);\n        if (isIOS && safariVer) safariToken = parseInt(safariVer[1], 10);\n        if (osToken != null || safariToken != null) {\n          iosMajor = Math.max(osToken || 0, safariToken || 0);\n        }\n\n        var root = document.documentElement;\n        var classes = [\"device-\" + type];\n        if (iosMajor != null) {\n          root.dataset.ios = String(iosMajor);\n          classes.push(iosMajor >= 27 ? \"ios-27-plus\" : \"ios-below-27\");\n        }\n        root.className = classes.join(\" \");\n      })();\n    <\/script>\n  </head>\n  <body>\n    <div class=\"page\">\n      <header class=\"powered\" aria-label=\"Powered by Grok\">\n        <span class=\"powered-by\">Powered by</span>\n        <span class=\"powered-brand\">\n          <img\n            class=\"grok-logo\"\n            src=\"/__grok/install/assets/homescreen/logo-grok.svg\"\n            width=\"14\"\n            height=\"14\"\n            alt=\"\"\n          />\n          <span class=\"powered-grok\">Grok</span>\n        </span>\n      </header>\n\n      <main class=\"content\">\n        <div class=\"ob\" aria-hidden=\"true\">\n          <img\n            class=\"ob-img ob-phone\"\n            src=\"/__grok/install/assets/homescreen/ob-phone.png\"\n            width=\"338\"\n            height=\"294\"\n            alt=\"\"\n          />\n          <img\n            class=\"ob-img ob-ipad\"\n            src=\"/__grok/install/assets/homescreen/ob-ipad.png\"\n            width=\"634\"\n            height=\"294\"\n            alt=\"\"\n          />\n        </div>\n\n        <section class=\"copy\">\n          <h1>Add {{APP_NAME}} to your&nbsp;Home&nbsp;Screen</h1>\n\n          <div class=\"steps\">\n            <p class=\"step step-tap step-ios27\">\n              <span class=\"muted\">Tap</span>\n              <span class=\"glass glass--icon\" aria-hidden=\"true\">\n                <img src=\"/__grok/install/assets/homescreen/glass-puzzle.svg\" width=\"24\" height=\"24\" alt=\"\" />\n              </span>\n              <span class=\"muted loc loc-phone\">in the bottom bar, then</span>\n              <span class=\"muted loc loc-ipad\">in the tool bar, then</span>\n              <span class=\"glass glass--icon\" aria-hidden=\"true\">\n                <img src=\"/__grok/install/assets/homescreen/glass-share.svg\" width=\"24\" height=\"24\" alt=\"\" />\n              </span>\n            </p>\n\n            <p class=\"step step-tap step-ios-legacy\">\n              <span class=\"muted\">Tap</span>\n              <span class=\"glass glass--icon\" aria-hidden=\"true\">\n                <img src=\"/__grok/install/assets/homescreen/glass-share.svg\" width=\"24\" height=\"24\" alt=\"\" />\n              </span>\n              <span class=\"muted loc loc-phone\">in the bottom bar</span>\n              <span class=\"muted loc loc-ipad\">in the tool bar</span>\n            </p>\n\n            <p class=\"step step-select\">\n              <span class=\"muted\">Select</span>\n              <span class=\"add-label\">\n                <img\n                  class=\"plus-icon\"\n                  src=\"/__grok/install/assets/homescreen/plus.svg\"\n                  width=\"16\"\n                  height=\"16\"\n                  alt=\"\"\n                />\n                <span class=\"add-text\">Add to Home Screen</span>\n              </span>\n            </p>\n          </div>\n        </section>\n      </main>\n\n      <main class=\"content content-desktop\">\n        <section class=\"copy\">\n          <h1>Open this link on your iPhone&nbsp;or&nbsp;iPad</h1>\n          <p class=\"desktop-note\">\n            This page shows how to add {{APP_NAME}} to an iOS Home Screen.\n          </p>\n          <a class=\"desktop-open\" href=\"{{APP_URL}}\">Open {{APP_NAME}}</a>\n        </section>\n      </main>\n    </div>\n  </body>\n</html>\n";
//#endregion
//#region \0virtual:grok-og-identity
var grokOgIdentity = { "site": {
	"title": "Fanecto",
	"card": "custom",
	"color": "A1112B",
	"image": "/og.jpg"
} };
//#endregion
//#region scripts/grok-pwa-shared.mjs
/**
* Single source of truth for platform head chrome (PWA, extensions.js, OG),
* shared by the Vite plugin and Nitro middleware. Plain ESM so `node --test`
* and the Nitro bundler can both consume it.
*/
var DEFAULT_APP_NAME = "Grok App";
var OG_SITE_REL_PATH = "src/lib/og/site.json";
var SHARE_META_KEYS = /* @__PURE__ */ new Set([
	"og:title",
	"og:description",
	"og:image",
	"og:image:width",
	"og:image:height",
	"og:type",
	"og:url",
	"og:site_name",
	"twitter:card",
	"twitter:title",
	"twitter:image",
	"twitter:description",
	"x:game:image",
	"x:game:image:width",
	"x:game:image:height"
]);
function escapeHtml(value) {
	return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&#39;");
}
/** Inverse of escapeHtml. Decode &amp; last so a single pass undoes one encode. */
function unescapeHtml(value) {
	return String(value).replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", "\"").replaceAll("&#39;", "'").replaceAll("&amp;", "&");
}
/** 6-digit hex for the og.grok.me placeholder, or "" if site.color is missing/invalid. */
function placeholderCardColor(site = {}) {
	const raw = String(site.color ?? "").trim();
	const hex = raw.startsWith("#") ? raw.slice(1) : raw;
	return /^[0-9a-fA-F]{6}$/.test(hex) ? hex : "";
}
/**
* "wild-race.grok.me" → "Wild Race". Only published app hosts encode the
* display name in the first label. Preview / guest hosts are image origins
* only — slugifying them produced internal names like "Hds Abc 3000 Xy".
*/
function appNameFromHost(hostHeader) {
	const host = String(hostHeader ?? "").split(",")[0].trim().split(":")[0].toLowerCase();
	if (!host.endsWith(".grok.me")) return DEFAULT_APP_NAME;
	const slug = host.split(".")[0] ?? "";
	if (!slug || slug === "www" || !/^[a-z0-9-]{1,63}$/.test(slug)) return DEFAULT_APP_NAME;
	return slug.split("-").filter(Boolean).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ") || "Grok App";
}
/** True for Vercel system domains. Envoy rewrites origin Host to these; they SSO-protect `/og.jpg`. */
function isVercelSystemHost(host) {
	return host === "vercel.app" || host.endsWith(".vercel.app") || host === "vercel.com" || host.endsWith(".vercel.com");
}
/** Hostname suitable for absolute og:image URLs. Preview guests (X-Forwarded-Host) are allowed. */
function publicAppHost(hostHeader) {
	const host = String(hostHeader ?? "").split(",")[0].trim().split(":")[0].toLowerCase();
	if (!host || !/^[a-z0-9.-]+$/.test(host) || !host.includes(".")) return "";
	if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) return "";
	if (isVercelSystemHost(host)) return "";
	return host;
}
/**
* Published apps always use `VITE_PUBLIC_HOSTNAME` (the grok.me host the
* deployer injects). Live preview has no such env, so fall back to the
* request host / X-Forwarded-Host. Never prefer request Host on a published
* app — Envoy rewrites it to `*.vercel.app`.
*/
function resolvePublicHost(hostHeader) {
	return publicAppHost(process.env?.VITE_PUBLIC_HOSTNAME) || publicAppHost(hostHeader);
}
function isInstallQuery(url) {
	const query = String(url ?? "").split("?", 2)[1] ?? "";
	const params = new URLSearchParams(query);
	const install = params.get("install");
	const platform = (params.get("platform") ?? "").toLowerCase();
	return (install === "1" || install === "true") && platform === "ios";
}
/** Paths that can carry an app document (vs assets / API / internals). */
function isDocumentPath(pathname) {
	const path = String(pathname ?? "");
	return !path.startsWith("/__grok/") && !path.startsWith("/api/") && !path.startsWith("/@") && !path.startsWith("/node_modules") && !/\.[a-z0-9]+$/i.test(path);
}
function acceptsHtml(accept) {
	const value = String(accept ?? "");
	return value === "" || value.includes("text/html") || value.includes("*/*");
}
/** The same URL without the install-tutorial params (used as the app link). */
function stripInstallParams(url) {
	const [path = "/", query = ""] = String(url ?? "/").split("?", 2);
	const params = new URLSearchParams(query);
	params.delete("install");
	params.delete("platform");
	const rest = params.toString();
	return rest ? `${path}?${rest}` : path;
}
function renderInstallPageHtml(template, { host, url } = {}) {
	return String(template).replaceAll("{{APP_NAME}}", escapeHtml(appNameFromHost(host))).replaceAll("{{APP_URL}}", escapeHtml(stripInstallParams(url)));
}
function renderWebManifest(hostHeader) {
	const name = appNameFromHost(hostHeader);
	return JSON.stringify({
		name,
		short_name: name,
		id: "/",
		start_url: "/",
		scope: "/",
		display: "standalone",
		background_color: "#000000",
		theme_color: "#000000",
		icons: [{
			src: "/__grok/icon-180.png",
			sizes: "180x180",
			type: "image/png"
		}]
	}, null, 2);
}
function grokPwaHeadTags(appName = DEFAULT_APP_NAME) {
	return [
		["manifest", "<link rel=\"manifest\" href=\"/__grok/manifest.webmanifest\">"],
		["apple-touch-icon", "<link rel=\"apple-touch-icon\" href=\"/__grok/icon-180.png\">"],
		["apple-mobile-web-app-title", `<meta name="apple-mobile-web-app-title" content="${escapeHtml(appName)}">`],
		["apple-mobile-web-app-status-bar-style", "<meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black\">"],
		["theme-color", "<meta name=\"theme-color\" content=\"#000000\">"]
	];
}
var GROK_EXTENSIONS_SCRIPT_SRC = "https://grok.com/grok-app-builder/extensions.js";
function readGrokProjectId() {
	const fromProcess = typeof process !== "undefined" ? process.env?.VITE_PROJECT_ID : "";
	return String(fromProcess ?? "").trim();
}
function readGrokExtensionsEnabled() {
	const fromProcess = typeof process !== "undefined" ? process.env?.VITE_GROK_EXTENSIONS : "";
	return String(fromProcess ?? "").trim() !== "0";
}
function readXCreator() {
	const fromProcess = typeof process !== "undefined" ? process.env?.X_CREATOR : "";
	return String(fromProcess ?? "").trim();
}
function readXCreatorId() {
	const fromProcess = typeof process !== "undefined" ? process.env?.X_CREATOR_ID : "";
	return String(fromProcess ?? "").trim();
}
function grokXCreatorHeadTags(creator = readXCreator(), creatorId = readXCreatorId()) {
	const name = String(creator ?? "").trim();
	const id = String(creatorId ?? "").trim();
	if (!name || !id) return [];
	return [`<meta property="x:creator" content="${escapeHtml(name)}">`, `<meta property="x:creator:id" content="${escapeHtml(id)}">`];
}
/** Platform "Created with Grok" banner — injected into every HTML document. */
function grokExtensionsHeadTags(projectId = readGrokProjectId()) {
	const id = escapeHtml(projectId);
	const tags = [];
	if (projectId) tags.push(`<meta name="grok-project-id" content="${id}">`);
	if (!readGrokExtensionsEnabled()) return tags;
	tags.push(`<script src="${GROK_EXTENSIONS_SCRIPT_SRC}"${projectId ? ` data-project-id="${id}"` : ""} defer><\/script>`);
	return tags;
}
function readOgSite(cwd = process.cwd()) {
	try {
		const raw = readFileSync(join(cwd, OG_SITE_REL_PATH), "utf8");
		const parsed = JSON.parse(raw);
		return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
	} catch {
		return {};
	}
}
/** Public path of an on-disk share card, or "" if neither file exists. */
function ogCardPublicPath(cwd = process.cwd()) {
	if (existsSync(join(cwd, "public/og.jpg"))) return "/og.jpg";
	if (existsSync(join(cwd, "public/og.png"))) return "/og.png";
	return "";
}
function detectCustomOgCard(cwd = process.cwd(), site = {}) {
	if (ogCardPublicPath(cwd)) return true;
	return siteHasCustomCard(site) || Boolean(String(site.image ?? "").trim());
}
/** Snapshot for Vite/Nitro to bake into the server bundle (Vercel has no workspace FS). */
function snapshotOgIdentity(cwd = process.cwd()) {
	const site = { ...readOgSite(cwd) };
	const disk = ogCardPublicPath(cwd);
	if (disk) {
		site.card = "custom";
		site.image = disk;
	} else {
		if (siteHasCustomCard(site)) delete site.card;
		if (site.image) delete site.image;
	}
	if (existsSync(join(cwd, "public/x-banner.jpg"))) site.banner = site.banner || "/x-banner.jpg";
	return { site };
}
function ogServiceUrl() {
	return (String(process.env?.VITE_OG_SERVICE_URL ?? "").trim() || "https://og.grok.me").replace(/\/+$/, "");
}
function titleFromDocument(html) {
	const match = String(html ?? "").match(/<title\b[^>]*>([^<]*)<\/title>/i);
	return match ? unescapeHtml(match[1]).trim() : "";
}
function resolveOgTitle(site = {}, appName = DEFAULT_APP_NAME, host = "", documentTitle = "") {
	const fromSite = String(site.title ?? "").trim();
	if (fromSite) return fromSite;
	const fromDoc = String(documentTitle ?? "").trim();
	if (fromDoc) return fromDoc;
	const fromHost = appNameFromHost(host);
	if (fromHost && fromHost !== "Grok App") return fromHost;
	return String(appName ?? "").trim() || "Grok App";
}
function siteHasCustomCard(site = {}) {
	return String(site.card ?? "").toLowerCase() === "custom";
}
/**
* Preview: public/og.jpg|png on disk.
* Vercel: the bake (`card=custom` / `image`) because the function cannot stat public/.
* Otherwise empty — caller emits the og.grok.me placeholder.
*/
function resolveOgCardAsset(site = {}, cwd = process.cwd()) {
	return ogCardPublicPath(cwd) || (detectCustomOgCard(cwd, site) ? String(site.image ?? "").trim() || "/og.jpg" : "");
}
/** Stamp `card=custom` when public/og.jpg or public/og.png is on disk. */
function applyCustomCardFromFs(site, cwd) {
	const disk = ogCardPublicPath(cwd);
	if (!disk) return site;
	return {
		...site,
		card: "custom",
		image: disk
	};
}
function grokOgHeadTags({ host = "", appName = DEFAULT_APP_NAME, site = {}, documentTitle = "", cwd = process.cwd() } = {}) {
	const title = resolveOgTitle(site, appName, host, documentTitle);
	const publicHost = resolvePublicHost(host);
	const tags = [`<meta name="twitter:card" content="summary_large_image">`, `<meta property="og:title" content="${escapeHtml(title)}">`];
	const description = String(site.description ?? "").trim();
	if (description) tags.push(`<meta property="og:description" content="${escapeHtml(description)}">`);
	if (String(site.type ?? "").toLowerCase() === "x:game") tags.push(`<meta property="og:type" content="x:game">`);
	if (publicHost) {
		const asset = resolveOgCardAsset(site, cwd);
		const custom = Boolean(asset);
		let image = custom ? `https://${publicHost}${asset.startsWith("/") ? asset : `/${asset}`}` : `${ogServiceUrl()}/v1/card.png?host=${encodeURIComponent(publicHost)}&title=${encodeURIComponent(title)}`;
		const color = !custom ? placeholderCardColor(site) : "";
		if (color) image += `&color=${encodeURIComponent(color)}`;
		tags.push(`<meta property="og:image" content="${escapeHtml(image)}">`);
		tags.push(`<meta property="og:image:width" content="1200">`);
		tags.push(`<meta property="og:image:height" content="630">`);
		const banner = String(site.banner ?? "").trim();
		if (banner) {
			const bannerUrl = `https://${publicHost}${banner.startsWith("/") ? banner : `/${banner}`}`;
			tags.push(`<meta property="x:game:image" content="${escapeHtml(bannerUrl)}">`);
			tags.push(`<meta property="x:game:image:width" content="1200">`);
			tags.push(`<meta property="x:game:image:height" content="264">`);
		}
	}
	return tags;
}
function stripGrokExtensionsScript(html) {
	return String(html).replace(/<script\b[^>]*\bsrc\s*=\s*["'][^"']*\/grok-app-builder\/extensions\.js[^"']*["'][^>]*>\s*<\/script>/gi, "");
}
function stripShareMetaTags(html) {
	return String(html).replace(/<meta\b[^>]*>/gi, (tag) => {
		const attrs = [...tag.matchAll(/\b(?:property|name)\s*=\s*["']([^"']+)["']/gi)];
		for (const match of attrs) if (SHARE_META_KEYS.has(String(match[1]).toLowerCase())) return "";
		return tag;
	});
}
function insertAfterHeadOpen(html, snippet) {
	if (/<head\b[^>]*>/i.test(html)) return html.replace(/<head\b[^>]*>/i, (open) => `${open}${snippet}`);
	if (/<html\b[^>]*>/i.test(html)) return html.replace(/<html\b[^>]*>/i, (open) => `${open}<head>${snippet}</head>`);
	return `<!doctype html><html><head>${snippet}</head>${html}`;
}
function insertBeforeHeadClose(html, snippet) {
	if (/<\/head>/i.test(html)) return html.replace(/<\/head>/i, `${snippet}</head>`);
	return insertAfterHeadOpen(html, snippet);
}
function normalizeHeadContext(ctx = {}) {
	const cwd = ctx.cwd ?? process.cwd();
	const site = applyCustomCardFromFs(ctx.site !== void 0 ? ctx.site : snapshotOgIdentity(cwd).site, cwd);
	return {
		appName: resolveOgTitle(site, ctx.appName ?? "Grok App", ctx.host ?? ""),
		projectId: ctx.projectId ?? readGrokProjectId(),
		creator: ctx.creator ?? readXCreator(),
		creatorId: ctx.creatorId ?? readXCreatorId(),
		host: ctx.host ?? "",
		cwd,
		site
	};
}
function injectGrokPwaHead(html, ctx = {}) {
	if (typeof html !== "string") return html;
	const { site, projectId, creator, creatorId, host, cwd } = normalizeHeadContext(ctx);
	const documentTitle = titleFromDocument(html);
	const appName = resolveOgTitle(site, ctx.appName ?? "Grok App", host, documentTitle);
	let next = stripShareMetaTags(html);
	if (!readGrokExtensionsEnabled()) next = stripGrokExtensionsScript(next);
	const missing = grokPwaHeadTags(appName).filter(([key]) => {
		if (key === "manifest") return !next.includes("href=\"/__grok/manifest.webmanifest\"");
		if (key === "apple-touch-icon") return !next.includes("href=\"/__grok/icon-180.png\"");
		return !next.includes(`name="${key}"`);
	}).map(([, tag]) => tag);
	next = insertAfterHeadOpen(next, grokOgHeadTags({
		host,
		appName,
		site,
		documentTitle,
		cwd
	}).join(""));
	if (readGrokExtensionsEnabled() && !next.includes("/grok-app-builder/extensions.js")) missing.push(...grokExtensionsHeadTags(projectId));
	else if (projectId && !next.includes("name=\"grok-project-id\"")) missing.push(`<meta name="grok-project-id" content="${escapeHtml(projectId)}">`);
	if (projectId && !next.includes("property=\"grok:app_id\"") && !next.includes("property='grok:app_id'")) missing.push(`<meta property="grok:app_id" content="${escapeHtml(projectId)}">`);
	const creatorTags = grokXCreatorHeadTags(creator, creatorId);
	if (creatorTags.length > 0) {
		if (!(next.includes("property=\"x:creator\" content=") || next.includes("property='x:creator' content="))) missing.push(creatorTags[0]);
		if (!next.includes("property=\"x:creator:id\"")) missing.push(creatorTags[1]);
	}
	if (missing.length === 0) return next;
	return insertBeforeHeadClose(next, missing.join(""));
}
function findHeadClose(buf) {
	return buf.toString("latin1").search(/<\/head>/i);
}
/**
* Streaming head injector: buffers only until `</head>` (ASCII marker; never
* appears inside a UTF-8 continuation byte), overwrites share-card metas,
* then passes later chunks through so streaming SSR keeps streaming.
*/
function createHeadInjector(ctx = {}) {
	const normalized = normalizeHeadContext(ctx);
	/** @type {Buffer[]} */
	let pending = [];
	let done = false;
	const apply = (html) => injectGrokPwaHead(html, {
		appName: normalized.appName,
		projectId: normalized.projectId,
		creator: normalized.creator,
		creatorId: normalized.creatorId,
		host: normalized.host,
		cwd: normalized.cwd,
		site: normalized.site
	});
	return {
		/** @param {Uint8Array | string} chunk @returns {Buffer[]} chunks ready to emit */
		push(chunk) {
			const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
			if (done) return [buf];
			pending.push(buf);
			const joined = Buffer.concat(pending);
			const at = findHeadClose(joined);
			if (at === -1) return [];
			done = true;
			pending = [];
			const closeLen = joined.toString("latin1", at).match(/^<\/head>/i)[0].length;
			const head = apply(joined.subarray(0, at + closeLen).toString("utf8"));
			return [Buffer.concat([Buffer.from(head, "utf8"), joined.subarray(at + closeLen)])];
		},
		/** @returns {Buffer[]} whatever is still buffered (no `</head>` seen) */
		flush() {
			if (done || pending.length === 0) return [];
			const rest = Buffer.concat(pending);
			pending = [];
			done = true;
			return [Buffer.from(apply(rest.toString("utf8")), "utf8")];
		}
	};
}
//#endregion
//#region server/middleware/grok-pwa.ts
/**
* Deployed-app (Nitro) half of the platform PWA chrome. Auto-registered as
* global h3 middleware because vite.config.ts sets `serverDir: "./server"` —
* without that option Nitro v3 never scans this directory.
*
* - `?install=1&platform=ios` on a document path → the Home Screen tutorial,
*   bundled into the server build via `?raw` (the public/ directory is CDN
*   static output on Vercel and not readable from the function).
* - `/__grok/manifest.webmanifest` → per-app-named manifest (kept out of
*   public/ so this dynamic response is the only one).
* - Other HTML documents → stream-inject PWA + OG head tags at `</head>`.
*   OG identity is baked via `virtual:grok-og-identity` at `vite build`
*   (this function cannot read `src/lib/og/site.json` or `public/og.jpg`).
*   This must be a middleware transforming `next()`: h3 discards the `response`
*   runtime hook's return value, and `render:html` does not exist in Nitro v3.
*/
function requestHost(event) {
	return event.req.headers.get("x-forwarded-host") ?? event.req.headers.get("host") ?? event.url.host;
}
function injectHeadStreaming(response, host) {
	const injector = createHeadInjector({
		host,
		site: grokOgIdentity.site
	});
	const transformed = response.body.pipeThrough(new TransformStream({
		transform(chunk, controller) {
			for (const out of injector.push(chunk)) controller.enqueue(out);
		},
		flush(controller) {
			for (const out of injector.flush()) controller.enqueue(out);
		}
	}));
	const headers = new Headers(response.headers);
	headers.delete("content-length");
	return new Response(transformed, {
		status: response.status,
		statusText: response.statusText,
		headers
	});
}
async function grokPwaMiddleware(event, next) {
	if ((event.req.method ?? "GET").toUpperCase() !== "GET") return next();
	const path = event.url.pathname;
	const urlWithQuery = path + event.url.search;
	if (path === "/__grok/manifest.webmanifest" || path === "/__grok/manifest.json") return new Response(renderWebManifest(requestHost(event)), { headers: {
		"content-type": "application/manifest+json; charset=utf-8",
		"cache-control": "no-cache"
	} });
	if (isInstallQuery(urlWithQuery) && isDocumentPath(path) && acceptsHtml(event.req.headers.get("accept"))) {
		const html = renderInstallPageHtml(install_page_default, {
			host: requestHost(event),
			url: urlWithQuery
		});
		return new Response(html, { headers: {
			"content-type": "text/html; charset=utf-8",
			"cache-control": "no-cache"
		} });
	}
	if (!isDocumentPath(path)) return next();
	const result = await next();
	if (result instanceof Response && result.body && String(result.headers.get("content-type") ?? "").includes("text/html") && !result.headers.get("content-encoding")) return injectHeadStreaming(result, requestHost(event));
	return result;
}
//#endregion
//#region #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_JpofcN = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_JpofcN
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
var globalMiddleware = [toEventHandler(static_default), toEventHandler(grokPwaMiddleware)].filter(Boolean);
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
//#endregion
//#region #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
//#endregion
//#region #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~middleware"].push(...globalMiddleware);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		middleware.push(...h3App["~middleware"]);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/hooks.mjs
function _captureError(error, type) {
	console.error(`[${type}]`, error);
	useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
	process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
	process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
//#endregion
//#region #nitro/virtual/tracing
var tracingSrvxPlugins = [];
//#endregion
//#region node_modules/nitro/dist/presets/node/runtime/node-server.mjs
var _parsedPort = Number.parseInt(process.env.NITRO_PORT ?? process.env.PORT ?? "");
var port = Number.isNaN(_parsedPort) ? 3e3 : _parsedPort;
var host = process.env.NITRO_HOST || process.env.HOST;
var cert = process.env.NITRO_SSL_CERT;
var key = process.env.NITRO_SSL_KEY;
var nitroApp = useNitroApp();
serve({
	port,
	hostname: host,
	tls: cert && key ? {
		cert,
		key
	} : void 0,
	fetch: nitroApp.fetch,
	plugins: [...tracingSrvxPlugins]
});
trapUnhandledErrors();
var node_server_default = {};
//#endregion
export { node_server_default as default };
