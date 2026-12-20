// סרטון שקט לפי בקשת רוני ("בלי רעש"): פס קול של שקט מלא, רק כדי שהקובץ ייפתח בכל טלפון.
const fs = require('fs');
const path = require('path');
const { SR, Bus } = require('./engine/audio/dsp');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const N = Math.ceil(sc.DURATION * SR);
fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), new Bus(N));
console.log('out/music.wav (silence)', sc.DURATION + 's');
