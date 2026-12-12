/* MailCraft — minimal ZIP writer (no compression, UTF-8 names). No dependencies. */
(function () {
  'use strict';
  const EB = window.EB;
  const TABLE = Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
  });
  const crc = (b) => {
    let c = 0xffffffff;
    for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };

  /** files: [{name, data: string | Uint8Array}] → Blob */
  EB.zip = (files) => {
    const enc = new TextEncoder();
    const d = new Date();
    const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const parts = [], central = [];
    let offset = 0;
    const record = (size, fields) => {
      const v = new DataView(new ArrayBuffer(size));
      fields.forEach(([at, len, val]) => (len === 2 ? v.setUint16(at, val, true) : v.setUint32(at, val, true)));
      return new Uint8Array(v.buffer);
    };
    files.forEach((f) => {
      const name = enc.encode(f.name);
      const data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
      const sum = crc(data);
      const common = (o) => [[o, 2, 20], [o + 2, 2, 0x0800], [o + 6, 2, time], [o + 8, 2, date], [o + 10, 4, sum], [o + 14, 4, data.length], [o + 18, 4, data.length], [o + 22, 2, name.length]];
      parts.push(record(30, [[0, 4, 0x04034b50], ...common(4)]), name, data);
      central.push(record(46, [[0, 4, 0x02014b50], [4, 2, 20], ...common(6), [42, 4, offset]]), name);
      offset += 30 + name.length + data.length;
    });
    const size = central.reduce((n, p) => n + p.length, 0);
    const end = record(22, [[0, 4, 0x06054b50], [8, 2, files.length], [10, 2, files.length], [12, 4, size], [16, 4, offset]]);
    return new Blob([...parts, ...central, end], { type: 'application/zip' });
  };
})();
