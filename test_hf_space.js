#!/usr/bin/env node
// ============================================================
// TEST SCRIPT — HuggingFace Space Endpoint
// Usage: node test_hf_space.js <image_path>
// Example: node test_hf_space.js ./test_skin.jpg
// Or run without args to use a sample image URL
// ============================================================

import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';
import https from 'https';

const HF_SPACE_URL = 'https://osamos360-skin-diseases-v1.hf.space';

// ============================================================
// 👇 SET YOUR IMAGE PATH HERE
// Use a relative path like './my_image.jpg'
// or an absolute path like 'C:/Users/you/Desktop/skin.jpg'
// ============================================================
const MY_IMAGE_PATH = 'C:/Users/ogund/Documents/Important stuffs/nkn/download (6).jpg';
// ============================================================

// ── Helper: download a sample image for testing ──────────────
async function downloadSampleImage(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (response) => {
      response.pipe(file);
      file.on('finish', () => { file.close(); resolve(dest); });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

// ── Test 1: Health check ─────────────────────────────────────
async function testHealthCheck() {
  console.log('\n' + '='.repeat(50));
  console.log('TEST 1: Health Check — GET /');
  console.log('='.repeat(50));

  try {
    const res = await axios.get(`${HF_SPACE_URL}/`, { timeout: 30000 });
    console.log('✅ Status:', res.status);
    console.log('   Response:', JSON.stringify(res.data, null, 2));
    return true;
  } catch (err) {
    if (err.code === 'ECONNABORTED') {
      console.log('⏳ Space is waking up (cold start). Wait 30 seconds and retry.');
    } else if (err.response?.status === 503) {
      console.log('⏳ Space is still loading (503). Wait 30 seconds and retry.');
    } else {
      console.log('❌ Health check failed:', err.message);
      if (err.response) {
        console.log('   HTTP Status:', err.response.status);
        console.log('   Response:', err.response.data);
      }
    }
    return false;
  }
}

// ── Test 2: Classes endpoint ──────────────────────────────────
async function testClasses() {
  console.log('\n' + '='.repeat(50));
  console.log('TEST 2: Classes — GET /classes');
  console.log('='.repeat(50));

  try {
    const res = await axios.get(`${HF_SPACE_URL}/classes`, { timeout: 15000 });
    console.log('✅ Status:', res.status);
    console.log('   Classes:', JSON.stringify(res.data, null, 2));
    return true;
  } catch (err) {
    console.log('❌ Classes endpoint failed:', err.message);
    return false;
  }
}

// ── Test 3: Predict with image ────────────────────────────────
async function testPredict(imagePath) {
  console.log('\n' + '='.repeat(50));
  console.log('TEST 3: Prediction — POST /predict');
  console.log('='.repeat(50));
  console.log('   Image:', imagePath);

  try {
    if (!fs.existsSync(imagePath)) {
      console.log('❌ Image file not found:', imagePath);
      return false;
    }

    const form = new FormData();
    form.append('file', fs.createReadStream(imagePath), {
      filename: path.basename(imagePath),
      contentType: imagePath.endsWith('.png') ? 'image/png' : 'image/jpeg'
    });

    console.log('   Sending request...');
    const startTime = Date.now();

    const res = await axios.post(
      `${HF_SPACE_URL}/predict`,
      form,
      {
        headers: form.getHeaders(),
        timeout: 120000   // 2 min — model may need to load
      }
    );

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`✅ Status: ${res.status} (took ${elapsed}s)`);
    console.log('\n   📊 PREDICTION RESULT:');
    console.log('   ' + '─'.repeat(40));
    console.log(`   🏥 Prediction  : ${res.data.prediction}`);
    console.log(`   📈 Confidence  : ${(res.data.confidence * 100).toFixed(1)}%`);
    console.log('\n   🔝 Top 3 predictions:');
    res.data.top3?.forEach((item, i) => {
      const bar = '█'.repeat(Math.round(item.confidence * 20));
      console.log(`   ${i + 1}. ${item.disease_class.padEnd(25)} ${(item.confidence * 100).toFixed(1)}% ${bar}`);
    });
    console.log(`\n   ⚠️  Disclaimer: ${res.data.disclaimer}`);
    return true;
  } catch (err) {
    if (err.code === 'ECONNABORTED') {
      console.log('❌ Request timed out after 2 minutes.');
      console.log('   The model may still be loading. Try again in 1 minute.');
    } else if (err.response) {
      console.log('❌ Prediction failed — HTTP', err.response.status);
      console.log('   Response:', JSON.stringify(err.response.data, null, 2));
    } else {
      console.log('❌ Prediction failed:', err.message);
    }
    return false;
  }
}

// ── Test 4: ResNet18 skin detector ───────────────────────────
async function testResNetPredict(imagePath) {
  console.log('\n' + '='.repeat(50));
  console.log('TEST 4: ResNet18 Prediction — POST /predict/resnet');
  console.log('='.repeat(50));
  console.log('   Image:', imagePath);

  try {
    if (!fs.existsSync(imagePath)) {
      console.log('❌ Image file not found:', imagePath);
      return false;
    }

    const form = new FormData();
    form.append('file', fs.createReadStream(imagePath), {
      filename:    path.basename(imagePath),
      contentType: imagePath.endsWith('.png') ? 'image/png' : 'image/jpeg'
    });

    console.log('   Sending request...');
    const startTime = Date.now();

    const res = await axios.post(
      `${HF_SPACE_URL}/predict/resnet`,
      form,
      {
        headers: form.getHeaders(),
        timeout: 120000
      }
    );

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`✅ Status: ${res.status} (took ${elapsed}s)`);
    console.log('\n   📊 RESNET PREDICTION RESULT:');
    console.log('   ' + '─'.repeat(40));
    console.log(`   🏥 Prediction  : ${res.data.prediction}`);
    console.log(`   📈 Confidence  : ${(res.data.confidence * 100).toFixed(1)}%`);
    console.log(`   🤖 Model       : ${res.data.model}`);
    console.log('\n   🔝 Top 3 predictions:');
    res.data.top3?.forEach((item, i) => {
      const bar = '█'.repeat(Math.round(item.confidence * 20));
      console.log(`   ${i + 1}. ${item.disease_class.padEnd(25)} ${(item.confidence * 100).toFixed(1)}% ${bar}`);
    });
    console.log(`\n   ⚠️  Disclaimer: ${res.data.disclaimer}`);
    return true;
  } catch (err) {
    if (err.code === 'ECONNABORTED') {
      console.log('❌ Request timed out. Try again in 1 minute.');
    } else if (err.response) {
      console.log('❌ ResNet prediction failed — HTTP', err.response.status);
      console.log('   Response:', JSON.stringify(err.response.data, null, 2));
    } else {
      console.log('❌ ResNet prediction failed:', err.message);
    }
    return false;
  }
}


async function main() {
  console.log('🔬 HuggingFace Space Test Script');
  console.log(`   Space URL: ${HF_SPACE_URL}`);

  // Use the path set at the top of this file
  const imagePath = MY_IMAGE_PATH;
  console.log(`\n   Using image: ${imagePath}`);

  // Run all tests
  const health = await testHealthCheck();

  if (!health) {
    console.log('\n⚠️  Space appears to be offline or still starting up.');
    console.log('   Wait 1-2 minutes for cold start and try again.');
    console.log('   Check Space status at: https://huggingface.co/spaces/osamos360/skin_diseases_v1');
    process.exit(1);
  }

  await testClasses();
  await testPredict(imagePath);
  await testResNetPredict(imagePath);

  console.log('\n' + '='.repeat(50));
  console.log('✅ All tests complete');
  console.log('='.repeat(50));
}

main().catch(err => {
  console.error('Unexpected error:', err.message);
  process.exit(1);
});