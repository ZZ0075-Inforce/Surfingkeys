const { toMatchImageSnapshot } = require('jest-image-snapshot');

expect.extend({ toMatchImageSnapshot });

// jsdom 沒有提供 TextEncoder／TextDecoder，但 aws4fetch（src/background/llm.js
// 的相依）在載入時就要用。瀏覽器本身有，所以補上 Node 的實作即可。
const { TextEncoder, TextDecoder } = require('util');
if (typeof global.TextEncoder === 'undefined') {
    global.TextEncoder = TextEncoder;
    global.TextDecoder = TextDecoder;
}
