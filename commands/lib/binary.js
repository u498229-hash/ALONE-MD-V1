'use strict';

function eBinary(value) {
  return Buffer.from(String(value), 'utf8').toString('hex').match(/.{1,2}/g)?.map(byte => parseInt(byte, 16).toString(2).padStart(8, '0')).join(' ') || '';
}

function dBinary(value) {
  const bits = String(value).trim().split(/[\s,]+/).filter(Boolean);
  if (!bits.length || bits.some(bit => !/^[01]{1,8}$/.test(bit))) {
    throw new Error('Provide binary bytes such as 01001000 01101001.');
  }
  return Buffer.from(bits.map(bit => parseInt(bit, 2))).toString('utf8');
}

module.exports = { eBinary, dBinary };
