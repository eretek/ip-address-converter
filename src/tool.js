/*! Eretek IT Admin Tools #102 — IP Address Converter */
ERT.def('102', {
	run: function (v, c) {
		var I = ERT.ip, B = BigInt, s = String(v.addr || '').trim().replace(/\s+/g, ''), fam = 0, val = null, src = 'dot';
		if (/^0x[0-9a-f]{1,32}$/i.test(s)) { val = B(s.toLowerCase()); src = 'hex'; }
		else if (/^[01]{8}(\.[01]{8}){3}$/.test(s) || /^[01]{32}$/.test(s)) { val = B('0b' + s.replace(/\./g, '')); fam = 4; src = 'bin'; }
		else if (/^\d{1,39}$/.test(s)) { val = B(s); src = 'int'; }
		else if (/^[0-9a-f]{8}$/i.test(s) && /[a-f]/i.test(s)) { val = B('0x' + s); fam = 4; src = 'hex'; }
		else { var p = I.parse(s); if (p) { fam = p.fam; val = p.v; } }
		if (val === null) { throw c.fe('addr', 'bad'); }
		if (!fam) { if (val <= I.maxv(4)) { fam = 4; } else if (val <= I.maxv(6)) { fam = 6; } else { throw c.fe('addr', 'big'); } }
		if (fam === 4 && val > I.maxv(4)) { throw c.fe('addr', 'big'); }
		var W = fam === 4 ? 32 : 128, bin = val.toString(2).padStart(W, '0'), hex = val.toString(16).padStart(W / 4, '0');
		var dot = I.fmt(fam, val), kv = [], cat = this.cat(fam, val, I), msgs = [];
		if (fam === 4) {
			var o = dot.split('.');
			kv.push([c.t('k_dot'), dot], [c.t('k_int'), val.toString()], [c.t('k_hex'), '0x' + hex.toUpperCase()],
				[c.t('k_hexdot'), o.map(function (x) { return ('0' + (+x).toString(16).toUpperCase()).slice(-2); }).join('.')],
				[c.t('k_bin'), bin.match(/.{8}/g).join('.')], [c.t('k_oct'), o.map(function (x) { return '0' + (+x).toString(8); }).join('.')],
				[c.t('k_map'), '::ffff:' + dot], [c.t('k_map6'), '::ffff:' + hex.slice(0, 4) + ':' + hex.slice(4)],
				[c.t('k_ptr'), o.slice().reverse().join('.') + '.in-addr.arpa'], [c.t('k_class'), c.t('cls_' + this.cls(+o[0]))], [c.t('k_cat'), c.t('cat_' + cat)]);
		} else {
			var nib = hex.split('').reverse().join('.');
			kv.push([c.t('k_short'), dot], [c.t('k_full'), I.full6(val)], [c.t('k_int'), val.toString()], [c.t('k_hex'), '0x' + hex.toUpperCase()],
				[c.t('k_bin'), bin.match(/.{16}/g).join(':')], [c.t('k_ptr'), nib + '.ip6.arpa'], [c.t('k_cat'), c.t('cat_' + cat)]);
			if (val >> B(32) === B(0xffff)) { kv.push([c.t('k_v4'), I.fmt4(val & B(0xffffffff))]); }
		}
		msgs.push([cat === 'public' || cat === 'gua' ? 'info' : 'ok', c.t('m_' + cat)]);
		if (src !== 'dot') { msgs.push(['info', c.t('from', { f: c.t('src_' + src) })]); }
		if (fam === 4 && /^\d+$/.test(s) && val <= B(255)) { msgs.push(['warn', c.t('small')]); }
		var copy = kv.map(function (x) { return x[0] + ': ' + x[1]; }).join('\n');
		return { big: dot, kv: kv, msgs: msgs, x: { copy: copy }, v: { fam: fam, dot: dot, int: val.toString(), hex: hex, cat: cat } };
	},
	cls: function (a) { return a < 128 ? 'a' : a < 192 ? 'b' : a < 224 ? 'c' : a < 240 ? 'd' : 'e'; },
	cat: function (fam, v, I) {
		var inN = function (cidr) { var n = I.parseCidr(cidr); return n.fam === fam && v >= n.net && v <= n.last; };
		var T = fam === 4 ? [['0.0.0.0/8', 'this'], ['10.0.0.0/8', 'private'], ['100.64.0.0/10', 'cgnat'], ['127.0.0.0/8', 'loop'], ['169.254.0.0/16', 'link'],
			['172.16.0.0/12', 'private'], ['192.0.0.0/24', 'reserved'], ['192.0.2.0/24', 'doc'], ['192.168.0.0/16', 'private'], ['198.18.0.0/15', 'bench'],
			['198.51.100.0/24', 'doc'], ['203.0.113.0/24', 'doc'], ['224.0.0.0/4', 'multi'], ['255.255.255.255/32', 'bcast'], ['240.0.0.0/4', 'reserved']]
			: [['::/128', 'unspec'], ['::1/128', 'loop'], ['::ffff:0:0/96', 'mapped'], ['64:ff9b::/96', 'nat64'], ['2001:db8::/32', 'doc'], ['fc00::/7', 'ula'],
			['fe80::/10', 'link'], ['ff00::/8', 'multi'], ['2000::/3', 'gua']];
		for (var i = 0; i < T.length; i++) { if (inN(T[i][0])) { return T[i][1]; } }
		return fam === 4 ? 'public' : 'reserved';
	}
});
