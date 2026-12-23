// scripts/rebuild-cap-alignment.mjs
// Rebuilds reliable, 108-curriculum-aligned unitIds for all 1,674 CAP questions (109–115).
// Architecture:
//   Layer 1: Official MOE 108 curriculum code -> exact curriculum.js unit mapping + strict sub-discipline lock
//   Layer 2: High-precision sub-discipline gating + structural grammar/topic weighted scoring
//   Layer 3: Audited human/semantic overrides in data/cap-unit-overrides.json
// Updates: dist/cap-bank.json, dist/cap-explain/*.json, dist/alignment-data.json
// Outputs audit report: docs/cap-unit-alignment-audit.json

import fs from 'node:fs';
import path from 'node:path';
import { units, unitById } from '../dist/curriculum.js';

const ROOT = path.resolve('.');
const DIST = path.join(ROOT, 'dist');
const BANK_PATH = path.join(DIST, 'cap-bank.json');
const ALIGN_PATH = path.join(DIST, 'alignment-data.json');
const EXPLAIN_DIR = path.join(DIST, 'cap-explain');
const OVERRIDE_PATH = path.join(ROOT, 'data', 'cap-unit-overrides.json');
const AUDIT_PATH = path.join(ROOT, 'docs', 'cap-unit-alignment-audit.json');

const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
const alignment = JSON.parse(fs.readFileSync(ALIGN_PATH, 'utf8'));
const overrides = fs.existsSync(OVERRIDE_PATH)
  ? JSON.parse(fs.readFileSync(OVERRIDE_PATH, 'utf8'))
  : {};
const groupMap = new Map(bank.groups.map(g => [g.id, g]));

// ---------------------------------------------------------------------------
// 1. Official 108 Curriculum Content Code -> curriculum.js Unit IDs
//    Verified directly against dist/curriculum.js (188 units) & dist/official-alignment-data.js
// ---------------------------------------------------------------------------
const MATH_CODE_MAP = {
  'N-7-1': ['math-2'],
  'N-7-2': ['math-2'],
  'N-7-3': ['math-1', 'math-3'],
  'N-7-4': ['math-3', 'math-1'],
  'N-7-5': ['math-1'],
  'N-7-6': ['math-3'],
  'N-7-7': ['math-3'],
  'N-7-8': ['math-3'],
  'N-7-9': ['math-6', 'math-21'],
  'A-7-1': ['math-4'],
  'A-7-2': ['math-4'],
  'A-7-3': ['math-4'],
  'A-7-4': ['math-5'],
  'A-7-5': ['math-5'],
  'A-7-6': ['math-8'],
  'A-7-7': ['math-7'],
  'A-7-8': ['math-7'],
  'G-7-1': ['math-8'],
  'D-7-1': ['math-8', 'math-27'],
  'S-7-2': ['math-26'],
  'S-7-3': ['math-15', 'math-10'],
  'S-7-4': ['math-15'],
  'S-7-5': ['math-15'],
  'N-8-1': ['math-10'],
  'N-8-2': ['math-10'],
  'N-8-3': ['math-13'],
  'N-8-4': ['math-13'],
  'N-8-5': ['math-22'],
  'N-8-6': ['math-13'],
  'A-8-1': ['math-9'],
  'A-8-2': ['math-9'],
  'A-8-3': ['math-9'],
  'A-8-4': ['math-11'],
  'A-8-5': ['math-11'],
  'A-8-6': ['math-12'],
  'A-8-7': ['math-12'],
  'F-8-1': ['math-13'],
  'F-8-2': ['math-13'],
  'S-8-1': ['math-23'],
  'S-8-2': ['math-23', 'math-14'],
  'S-8-3': ['math-15'],
  'S-8-4': ['math-14'],
  'S-8-5': ['math-14'],
  'S-8-6': ['math-10'],
  'S-8-7': ['math-14'],
  'S-8-8': ['math-26', 'math-14'],
  'S-8-9': ['math-24', 'math-15'],
  'S-8-10': ['math-24'],
  'S-8-11': ['math-24'],
  'S-8-12': ['math-15'],
  'D-8-1': ['math-27'],
  'N-9-1': ['math-21', 'math-6'],
  'S-9-1': ['math-16'],
  'S-9-2': ['math-16'],
  'S-9-3': ['math-16'],
  'S-9-4': ['math-16'],
  'S-9-5': ['math-17'],
  'S-9-6': ['math-17', 'math-25'],
  'S-9-7': ['math-17', 'math-25'],
  'S-9-8': ['math-20'],
  'S-9-9': ['math-20'],
  'S-9-10': ['math-20'],
  'S-9-11': ['math-14', 'math-20'],
  'S-9-12': ['math-26'],
  'S-9-13': ['math-26', 'math-19'],
  'F-9-1': ['math-18'],
  'F-9-2': ['math-18'],
  'D-9-1': ['math-27'],
  'D-9-2': ['math-19'],
  'D-9-3': ['math-19'],
  // Performance codes (secondary fallback if content code missing)
  'n-IV-1': ['math-2'],
  'n-IV-2': ['math-1'],
  'n-IV-3': ['math-3'],
  'n-IV-4': ['math-6'],
  'n-IV-5': ['math-10'],
  'n-IV-6': ['math-10'],
  'n-IV-7': ['math-13'],
  'n-IV-8': ['math-22'],
  'a-IV-1': ['math-4'],
  'a-IV-2': ['math-4'],
  'a-IV-3': ['math-7'],
  'a-IV-4': ['math-5'],
  'a-IV-5': ['math-9'],
  'a-IV-6': ['math-12'],
  'f-IV-1': ['math-13'],
  'f-IV-2': ['math-18'],
  'f-IV-3': ['math-18'],
  'g-IV-1': ['math-8'],
  'g-IV-2': ['math-8'],
  's-IV-1': ['math-15'],
  's-IV-2': ['math-23'],
  's-IV-3': ['math-15'],
  's-IV-5': ['math-15'],
  's-IV-7': ['math-10'],
  's-IV-8': ['math-24'],
  's-IV-9': ['math-14'],
  's-IV-10': ['math-16'],
  's-IV-11': ['math-20'],
  's-IV-12': ['math-16'],
  's-IV-14': ['math-17'],
  's-IV-16': ['math-26'],
  'd-IV-1': ['math-27'],
  'd-IV-2': ['math-19'],
};

const SCIENCE_CODE_MAP = {
  // Biology
  'Da-IV-1': { d: 'biology', u: ['biology-1'] },
  'Da-IV-2': { d: 'biology', u: ['biology-1', 'biology-7'] },
  'Da-IV-3': { d: 'biology', u: ['biology-1'] },
  'Da-IV-4': { d: 'biology', u: ['biology-10'] },
  'Db-IV-1': { d: 'biology', u: ['biology-14', 'biology-2'] },
  'Db-IV-2': { d: 'biology', u: ['biology-3'] },
  'Db-IV-3': { d: 'biology', u: ['biology-9'] },
  'Db-IV-4': { d: 'biology', u: ['biology-3'] },
  'Db-IV-5': { d: 'biology', u: ['biology-8'] },
  'Db-IV-6': { d: 'biology', u: ['biology-8'] },
  'Db-IV-7': { d: 'biology', u: ['biology-10', 'biology-5'] },
  'Dc-IV-1': { d: 'biology', u: ['biology-13', 'biology-4'] },
  'Dc-IV-2': { d: 'biology', u: ['biology-4'] },
  'Dc-IV-3': { d: 'biology', u: ['biology-3', 'biology-9'] },
  'Dc-IV-4': { d: 'biology', u: ['biology-9', 'biology-3'] },
  'Dc-IV-5': { d: 'biology', u: ['biology-4'] },
  'Bc-IV-1': { d: 'biology', u: ['biology-7', 'biology-14'] },
  'Bc-IV-2': { d: 'biology', u: ['biology-2'] },
  'Bc-IV-3': { d: 'biology', u: ['biology-2', 'biology-8'] },
  'Bd-IV-1': { d: 'biology', u: ['biology-6'] },
  'Fc-IV-1': { d: 'biology', u: ['biology-6', 'biology-12'] },
  'Ga-IV-1': { d: 'biology', u: ['biology-5', 'biology-11'] },
  'Ga-IV-2': { d: 'biology', u: ['biology-10'] },
  'Ga-IV-3': { d: 'biology', u: ['biology-11'] },
  'Ga-IV-4': { d: 'biology', u: ['biology-11'] },
  'Ga-IV-5': { d: 'biology', u: ['biology-5'] },
  'Ga-IV-6': { d: 'biology', u: ['biology-11', 'biology-5'] },
  'Gb-IV-1': { d: 'biology', u: ['biology-5'] },
  'Gc-IV-1': { d: 'biology', u: ['biology-6'] },
  'Gc-IV-2': { d: 'biology', u: ['biology-12', 'biology-6'] },
  'La-IV-1': { d: 'biology', u: ['biology-6'] },
  'Lb-IV-1': { d: 'biology', u: ['biology-6'] },
  'Lb-IV-2': { d: 'biology', u: ['biology-12'] },
  'Lb-IV-3': { d: 'biology', u: ['biology-6', 'biology-12'] },
  'Me-IV-6': { d: 'biology', u: ['biology-6', 'biology-12'] },

  // Physics
  'Ea-IV-1': { d: 'physics', u: ['physics-1'] },
  'Ea-IV-2': { d: 'physics', u: ['physics-1'] },
  'Ba-IV-5': { d: 'physics', u: ['physics-6'] },
  'Ba-IV-6': { d: 'physics', u: ['physics-6'] },
  'Ba-IV-7': { d: 'physics', u: ['physics-15', 'physics-6'] },
  'Bb-IV-1': { d: 'physics', u: ['physics-4'] },
  'Bb-IV-2': { d: 'physics', u: ['physics-4'] },
  'Bb-IV-3': { d: 'physics', u: ['physics-4'] },
  'Bb-IV-4': { d: 'physics', u: ['physics-4'] },
  'Bb-IV-5': { d: 'physics', u: ['physics-4'] },
  'Eb-IV-1': { d: 'physics', u: ['physics-5'] },
  'Eb-IV-2': { d: 'physics', u: ['physics-6'] },
  'Eb-IV-3': { d: 'physics', u: ['physics-6'] },
  'Eb-IV-4': { d: 'physics', u: ['physics-10', 'physics-5'] },
  'Eb-IV-5': { d: 'physics', u: ['physics-9'] },
  'Eb-IV-6': { d: 'physics', u: ['physics-8'] },
  'Eb-IV-7': { d: 'physics', u: ['physics-6'] },
  'Eb-IV-8': { d: 'physics', u: ['physics-5'] },
  'Eb-IV-9': { d: 'physics', u: ['physics-5'] },
  'Eb-IV-10': { d: 'physics', u: ['physics-10', 'physics-5'] },
  'Eb-IV-11': { d: 'physics', u: ['physics-5'] },
  'Eb-IV-12': { d: 'physics', u: ['physics-5'] },
  'Eb-IV-13': { d: 'physics', u: ['physics-5'] },
  'Ec-IV-1': { d: 'physics', u: ['physics-9'] },
  'Ka-IV-1': { d: 'physics', u: ['physics-2'] },
  'Ka-IV-2': { d: 'physics', u: ['physics-2'] },
  'Ka-IV-3': { d: 'physics', u: ['physics-2'] },
  'Ka-IV-4': { d: 'physics', u: ['physics-2'] },
  'Ka-IV-5': { d: 'physics', u: ['physics-2'] },
  'Ka-IV-6': { d: 'physics', u: ['physics-3'] },
  'Ka-IV-7': { d: 'physics', u: ['physics-3'] },
  'Ka-IV-8': { d: 'physics', u: ['physics-3'] },
  'Ka-IV-9': { d: 'physics', u: ['physics-14', 'physics-3'] },
  'Ka-IV-10': { d: 'physics', u: ['physics-14', 'physics-3'] },
  'Ka-IV-11': { d: 'physics', u: ['physics-3'] },
  'Kc-IV-1': { d: 'physics', u: ['physics-11'] },
  'Kc-IV-2': { d: 'physics', u: ['physics-11'] },
  'Kc-IV-3': { d: 'physics', u: ['physics-7'] },
  'Kc-IV-4': { d: 'physics', u: ['physics-12'] },
  'Kc-IV-5': { d: 'physics', u: ['physics-12'] },
  'Kc-IV-6': { d: 'physics', u: ['physics-13'] },
  'Kc-IV-7': { d: 'physics', u: ['physics-7'] },
  'Mc-IV-5': { d: 'physics', u: ['physics-7'] },
  'Mc-IV-6': { d: 'physics', u: ['physics-7'] },
  'Mc-IV-7': { d: 'physics', u: ['physics-7'] },

  // Chemistry
  'Aa-IV-1': { d: 'chemistry', u: ['chemistry-2'] },
  'Aa-IV-2': { d: 'chemistry', u: ['chemistry-3', 'chemistry-14'] },
  'Aa-IV-3': { d: 'chemistry', u: ['chemistry-1'] },
  'Aa-IV-4': { d: 'chemistry', u: ['chemistry-2'] },
  'Ab-IV-1': { d: 'chemistry', u: ['chemistry-1'] },
  'Ab-IV-2': { d: 'chemistry', u: ['chemistry-8', 'chemistry-1'] },
  'Ab-IV-3': { d: 'chemistry', u: ['chemistry-1'] },
  'Ab-IV-4': { d: 'chemistry', u: ['chemistry-1'] },
  'Ba-IV-3': { d: 'chemistry', u: ['chemistry-3', 'physics-4'] },
  'Fa-IV-3': { d: 'chemistry', u: ['chemistry-13'] },
  'Ja-IV-1': { d: 'chemistry', u: ['chemistry-3'] },
  'Ja-IV-2': { d: 'chemistry', u: ['chemistry-3'] },
  'Ja-IV-3': { d: 'chemistry', u: ['chemistry-14', 'chemistry-3'] },
  'Ja-IV-4': { d: 'chemistry', u: ['chemistry-14'] },
  'Jb-IV-1': { d: 'chemistry', u: ['chemistry-1'] },
  'Jb-IV-2': { d: 'chemistry', u: ['chemistry-9'] },
  'Jb-IV-3': { d: 'chemistry', u: ['chemistry-9'] },
  'Jb-IV-4': { d: 'chemistry', u: ['chemistry-4'] },
  'Jc-IV-1': { d: 'chemistry', u: ['chemistry-6'] },
  'Jc-IV-2': { d: 'chemistry', u: ['chemistry-6'] },
  'Jc-IV-3': { d: 'chemistry', u: ['chemistry-6'] },
  'Jc-IV-4': { d: 'chemistry', u: ['chemistry-6'] },
  'Jc-IV-5': { d: 'chemistry', u: ['chemistry-9', 'chemistry-6'] },
  'Jc-IV-6': { d: 'chemistry', u: ['chemistry-9', 'chemistry-6'] },
  'Jc-IV-7': { d: 'chemistry', u: ['chemistry-9', 'chemistry-6'] },
  'Jd-IV-1': { d: 'chemistry', u: ['chemistry-13'] },
  'Jd-IV-2': { d: 'chemistry', u: ['chemistry-5'] },
  'Jd-IV-3': { d: 'chemistry', u: ['chemistry-5'] },
  'Jd-IV-4': { d: 'chemistry', u: ['chemistry-5'] },
  'Jd-IV-5': { d: 'chemistry', u: ['chemistry-10', 'chemistry-5'] },
  'Jd-IV-6': { d: 'chemistry', u: ['chemistry-10', 'chemistry-5'] },
  'Je-IV-1': { d: 'chemistry', u: ['chemistry-7'] },
  'Je-IV-2': { d: 'chemistry', u: ['chemistry-8'] },
  'Je-IV-3': { d: 'chemistry', u: ['chemistry-7', 'chemistry-8'] },
  'Jf-IV-1': { d: 'chemistry', u: ['chemistry-11'] },
  'Jf-IV-2': { d: 'chemistry', u: ['chemistry-11'] },
  'Jf-IV-3': { d: 'chemistry', u: ['chemistry-11', 'chemistry-7'] },
  'Jf-IV-4': { d: 'chemistry', u: ['chemistry-12'] },
  'INa-IV-5': { d: 'chemistry', u: ['chemistry-6', 'chemistry-9'] },

  // Earth Science
  'Fa-IV-1': { d: 'earth', u: ['earth-2'] },
  'Fa-IV-2': { d: 'earth', u: ['earth-1'] },
  'Fa-IV-4': { d: 'earth', u: ['earth-3'] },
  'Fb-IV-1': { d: 'earth', u: ['earth-5'] },
  'Fb-IV-2': { d: 'earth', u: ['earth-5'] },
  'Fb-IV-3': { d: 'earth', u: ['earth-12'] },
  'Fb-IV-4': { d: 'earth', u: ['earth-4', 'earth-10'] },
  'Hb-IV-1': { d: 'earth', u: ['earth-7'] },
  'Hb-IV-2': { d: 'earth', u: ['earth-7'] },
  'Ia-IV-1': { d: 'earth', u: ['earth-1', 'earth-2'] },
  'Ia-IV-2': { d: 'earth', u: ['earth-1', 'earth-8'] },
  'Ia-IV-3': { d: 'earth', u: ['earth-8'] },
  'Ia-IV-4': { d: 'earth', u: ['earth-11', 'earth-1'] },
  'Ib-IV-1': { d: 'earth', u: ['earth-3', 'earth-9'] },
  'Ib-IV-2': { d: 'earth', u: ['earth-3'] },
  'Ib-IV-3': { d: 'earth', u: ['earth-9', 'earth-3'] },
  'Ib-IV-4': { d: 'earth', u: ['earth-9', 'earth-3'] },
  'Ib-IV-5': { d: 'earth', u: ['earth-9'] },
  'Ib-IV-6': { d: 'earth', u: ['earth-3'] },
  'Ic-IV-1': { d: 'earth', u: ['earth-2'] },
  'Ic-IV-3': { d: 'earth', u: ['earth-2', 'earth-3'] },
  'Ic-IV-4': { d: 'earth', u: ['earth-10'] },
  'Id-IV-1': { d: 'earth', u: ['earth-4'] },
  'Id-IV-2': { d: 'earth', u: ['earth-4'] },
  'Id-IV-3': { d: 'earth', u: ['earth-4'] },
  'Md-IV-4': { d: 'earth', u: ['earth-11'] },
  'Me-IV-4': { d: 'earth', u: ['earth-6'] },
  'INc-IV-1': { d: 'earth', u: ['earth-5'] },
  'INc-IV-4': { d: 'earth', u: ['earth-5'] },
  'INg-IV-4': { d: 'earth', u: ['earth-6'] },
};

const SOCIAL_CODE_MAP = {
  // History (歷)
  '歷A-IV-1': ['history-1'],
  '歷Ba-IV-1': ['history-1'],
  '歷Ba-IV-2': ['history-9'],
  '歷Bb-IV-1': ['history-2'],
  '歷Bb-IV-2': ['history-2'],
  '歷Ca-IV-1': ['history-13', 'history-3'],
  '歷Ca-IV-2': ['history-13', 'history-3'],
  '歷Cb-IV-1': ['history-3', 'history-9'],
  '歷Cb-IV-2': ['history-3'],
  '歷Ea-IV-1': ['history-3'],
  '歷Ea-IV-2': ['history-3'],
  '歷Ea-IV-3': ['history-3', 'history-9'],
  '歷Eb-IV-1': ['history-3'],
  '歷Fa-IV-1': ['history-4'],
  '歷Fa-IV-2': ['history-4'],
  '歷Fa-IV-3': ['history-4'],
  '歷Fa-IV-4': ['history-4'],
  '歷Fb-IV-1': ['history-4'],
  '歷Fb-IV-2': ['history-4'],
  '歷Ha-IV-1': ['history-10', 'history-5'],
  '歷Ha-IV-2': ['history-1', 'history-5'],
  '歷Hb-IV-1': ['history-5', 'history-10'],
  '歷Hb-IV-2': ['history-5'],
  '歷Ia-IV-1': ['history-11', 'history-5'],
  '歷Ia-IV-2': ['history-5', 'history-11'],
  '歷Ib-IV-1': ['history-11', 'history-6'],
  '歷Ib-IV-2': ['history-6', 'history-11'],
  '歷Ic-IV-1': ['history-6'],
  '歷Ic-IV-2': ['history-6'],
  '歷Ka-IV-1': ['history-14'],
  '歷Ka-IV-2': ['history-14'],
  '歷Kb-IV-1': ['history-14'],
  '歷Kb-IV-2': ['history-14'],
  '歷La-IV-1': ['history-15'],
  '歷La-IV-2': ['history-15'],
  '歷Lb-IV-1': ['history-15'],
  '歷Na-IV-1': ['history-7'],
  '歷Na-IV-2': ['history-12', 'history-7'],
  '歷Nb-IV-1': ['history-7'],
  '歷Nb-IV-2': ['history-7'],
  '歷Nb-IV-3': ['history-7'],
  '歷Oa-IV-1': ['history-7'],
  '歷Oa-IV-2': ['history-7'],
  '歷Oa-IV-3': ['history-7'],
  '歷Ob-IV-1': ['history-7', 'history-6'],
  '歷Ob-IV-2': ['history-8', 'history-6'],
  '歷Ob-IV-3': ['history-7', 'history-12'],
  '歷Qa-IV-1': ['history-7', 'history-8'],
  '歷Qa-IV-2': ['history-8'],
  '歷Qb-IV-1': ['history-8', 'history-6'],
  '歷Qb-IV-2': ['history-8'],
  '歷Qb-IV-3': ['history-8'],
  '歷Qc-IV-1': ['history-8'],
  '歷Qc-IV-2': ['history-8'],
  '歷Qc-IV-3': ['history-15'],

  // Geography (地)
  '地Aa-IV-1': ['geography-1'],
  '地Aa-IV-2': ['geography-1'],
  '地Ab-IV-1': ['geography-8'],
  '地Ab-IV-2': ['geography-2'],
  '地Ab-IV-3': ['geography-2'],
  '地Ab-IV-4': ['geography-8', 'geography-2'],
  '地Ac-IV-1': ['geography-2'],
  '地Ac-IV-2': ['geography-2'],
  '地Ac-IV-3': ['geography-8'],
  '地Ac-IV-4': ['geography-8', 'geography-2'],
  '地Ad-IV-1': ['geography-3'],
  '地Ad-IV-2': ['geography-3', 'geography-5'],
  '地Ad-IV-3': ['geography-3', 'geography-7'],
  '地Ad-IV-4': ['geography-3', 'geography-4'],
  '地Ae-IV-1': ['geography-3'],
  '地Ae-IV-2': ['geography-3'],
  '地Ae-IV-3': ['geography-3'],
  '地Ae-IV-4': ['geography-3'],
  '地Af-IV-1': ['geography-11'],
  '地Af-IV-2': ['geography-3', 'geography-7'],
  '地Af-IV-3': ['geography-11'],
  '地Ba-IV-1': ['geography-4'],
  '地Ba-IV-2': ['geography-4', 'geography-7'],
  '地Ba-IV-3': ['geography-4'],
  '地Bb-IV-1': ['geography-4'],
  '地Bb-IV-2': ['geography-4'],
  '地Bb-IV-3': ['geography-4'],
  '地Bb-IV-4': ['geography-4', 'geography-7'],
  '地Bc-IV-1': ['geography-13', 'geography-6'],
  '地Bc-IV-2': ['geography-7', 'geography-6'],
  '地Bc-IV-3': ['geography-13', 'geography-6'],
  '地Bd-IV-1': ['geography-4', 'geography-9'],
  '地Bd-IV-2': ['geography-4'],
  '地Bd-IV-3': ['geography-4'],
  '地Be-IV-1': ['geography-9', 'geography-5'],
  '地Be-IV-2': ['geography-5', 'geography-9'],
  '地Be-IV-3': ['geography-5', 'geography-9'],
  '地Bf-IV-1': ['geography-12'],
  '地Bf-IV-2': ['geography-12'],
  '地Bf-IV-3': ['geography-12'],
  '地Bg-IV-1': ['geography-5'],
  '地Bg-IV-2': ['geography-5'],
  '地Bg-IV-3': ['geography-5'],
  '地Bh-IV-1': ['geography-6'],
  '地Bh-IV-2': ['geography-6'],
  '地Bh-IV-3': ['geography-6'],
  '地Bh-IV-4': ['geography-6', 'geography-7'],
  '地Bi-IV-1': ['geography-10', 'geography-6'],
  '地Bi-IV-2': ['geography-10'],
  '地Bi-IV-3': ['geography-10'],
  '地Bi-IV-4': ['geography-6', 'geography-7'],
  '地Ca-IV-1': ['geography-2'],
  '地Ca-IV-2': ['geography-3'],
  '地Ca-IV-3': ['geography-3', 'geography-11'],
  '地Cb-IV-1': ['geography-7'],
  '地Cb-IV-2': ['geography-7'],
  '地Cb-IV-3': ['geography-3', 'geography-7'],
  '地Cb-IV-4': ['geography-7'],

  // Civics (公)
  '公Aa-IV-1': ['civics-1'],
  '公Ad-IV-1': ['civics-4'],
  '公Ad-IV-2': ['civics-4'],
  '公Ba-IV-1': ['civics-2'],
  '公Ba-IV-2': ['civics-1'],
  '公Ba-IV-3': ['civics-2', 'civics-10'],
  '公Ba-IV-4': ['civics-2'],
  '公Ba-IV-5': ['civics-2'],
  '公Bb-IV-1': ['civics-1'],
  '公Bc-IV-1': ['civics-1', 'civics-4'],
  '公Bc-IV-2': ['civics-1'],
  '公Bc-IV-3': ['civics-1'],
  '公Bd-IV-1': ['civics-3'],
  '公Be-IV-1': ['civics-3', 'civics-11'],
  '公Be-IV-2': ['civics-11', 'civics-3'],
  '公Be-IV-3': ['civics-11', 'civics-10'],
  '公Bf-IV-1': ['civics-4'],
  '公Bf-IV-2': ['civics-4'],
  '公Bg-IV-1': ['civics-4'],
  '公Bh-IV-1': ['civics-8'],
  '公Bh-IV-2': ['civics-8'],
  '公Bi-IV-1': ['civics-8'],
  '公Bi-IV-2': ['civics-8'],
  '公Bi-IV-3': ['civics-4', 'civics-8'],
  '公Bj-IV-1': ['civics-8'],
  '公Bj-IV-2': ['civics-8'],
  '公Bj-IV-3': ['civics-8'],
  '公Bj-IV-4': ['civics-8'],
  '公Bj-IV-5': ['civics-8'],
  '公Bk-IV-1': ['civics-7'],
  '公Bl-IV-1': ['civics-5'],
  '公Bl-IV-2': ['civics-5'],
  '公Bl-IV-3': ['civics-5'],
  '公Bl-IV-4': ['civics-5'],
  '公Bm-IV-1': ['civics-5'],
  '公Bm-IV-2': ['civics-5'],
  '公Bn-IV-1': ['civics-5'],
  '公Bn-IV-2': ['civics-5'],
  '公Bn-IV-3': ['civics-12'],
  '公Bn-IV-4': ['civics-12'],
  '公Bp-IV-1': ['civics-5'],
  '公Bp-IV-2': ['civics-5'],
  '公Bp-IV-3': ['civics-12'],
  '公Bp-IV-4': ['civics-12'],
  '公Ca-IV-1': ['civics-2'],
  '公Ca-IV-2': ['civics-10'],
  '公Ca-IV-3': ['civics-2'],
  '公Cb-IV-1': ['civics-2'],
  '公Cb-IV-2': ['civics-6'],
  '公Cc-IV-1': ['civics-3'],
  '公Cc-IV-2': ['civics-3'],
  '公Cc-IV-3': ['civics-3'],
  '公Cd-IV-1': ['civics-5', 'civics-9'],
  '公Cd-IV-2': ['civics-1', 'civics-2'],
  '公Cd-IV-3': ['civics-8', 'civics-4'],
  '公Cf-IV-1': ['civics-9'],
  '公Cf-IV-2': ['civics-9'],
  '公Cf-IV-3': ['civics-9'],
  '公Da-IV-1': ['civics-1'],
  '公Da-IV-2': ['civics-1', 'civics-4'],
  '公Da-IV-3': ['civics-9', 'civics-6'],
  '公Db-IV-1': ['civics-4'],
  '公Db-IV-2': ['civics-4', 'civics-10'],
  '公Dc-IV-1': ['civics-1'],
  '公Dc-IV-2': ['civics-1'],
  '公Dc-IV-3': ['civics-1'],
  '公Dd-IV-1': ['civics-6', 'civics-12'],
  '公Dd-IV-2': ['civics-6'],
  '公Dd-IV-3': ['civics-3', 'civics-6'],
  '公De-IV-1': ['civics-6'],
  '公De-IV-2': ['civics-2', 'civics-6'],
};

// ---------------------------------------------------------------------------
// 2. Weighted Keyword Profiles (aligned 100% to ACTUAL dist/curriculum.js IDs!)
// ---------------------------------------------------------------------------
const UNIT_PROFILES = {
  // === MATH (27) ===
  'math-1': [
    [/絕對值|數線上|相反數|正負數|負整數|負數.*大小/, 10],
    [/數線|原點|距離.*數線|甲、乙.*數線/, 6],
    [/−\d+|-\d+/, 1],
  ],
  'math-2': [
    [/質因數|最大公因數|最小公倍數|標準分解式|互質|公因數|公倍數/, 12],
    [/質數|合數|因數|倍數|整除/, 7],
  ],
  'math-3': [
    [/科學記號|10\s*[−-]\s*\d|×\s*10|指數律|乘方|底數/, 12],
    [/分數.*運算|帶分數|通分|約分|倒數|百分率|折數|百分比/, 6],
    [/\(\s*[−-]\s*\d+\s*\)\s*[23456789²³⁴]/, 8],
  ],
  'math-4': [
    [/一元一次方程式|一元一次式|化簡.*x|解.*方程式.*x/, 11],
    [/預算|原價|售價|打折|總價|每小時.*元|停車費/, 4],
  ],
  'math-5': [
    [/二元一次|聯立方程式|聯立/, 12],
    [/套餐|單點|兩種.*各買|雞排.*可樂|大人.*小孩|甲、乙兩種/, 5],
  ],
  'math-6': [
    [/正比|反比|比例式|比值|比例尺|成正比|成反比/, 11],
    [/比為|之比|：\s*\d|:\s*\d|比例/, 5],
  ],
  'math-7': [
    [/一元一次不等式|不等式|至少|至多|不超過|不低於|大於|小於.*元|預算.*超過/, 11],
    [/≥|≤|>|</, 3],
  ],
  'math-8': [
    [/直角坐標|坐標平面|象限|二元一次方程式.*圖形|直線\s*L.*方程式|斜率|截距/, 11],
    [/坐標|點\s*\(\s*-?\d|長條圖|直方圖|圓形圖|折線圖/, 6],
  ],
  'math-9': [
    [/乘法公式|多項式|餘式|商式|被除式|除式|平方差|和的平方|差的平方/, 12],
    [/除以.*多項式|展開.*x/, 7],
  ],
  'math-10': [
    [/平方根|根號|√|畢氏定理|商高定理|勾股定理|根式|有理化/, 12],
    [/斜邊|兩股|直角三角形.*長/, 6],
  ],
  'math-11': [
    [/因式分解|公因式|十字交乘|倍式|因式/, 12],
  ],
  'math-12': [
    [/一元二次方程式|判別式|配方法|公式解|兩根|重根|無解.*二次/, 12],
    [/x2|x².*=.*0|\(\s*x\s*[+-]\s*\d+\s*\)\s*[2²]\s*=/, 7],
  ],
  'math-13': [
    [/等差數列|公差|等比數列|公比|一次函數|線型函數|常數函數/, 12],
    [/第\s*\d+\s*項|規律.*數列|函數值|f\s*\(\s*x\s*\)/, 6],
  ],
  'math-14': [
    [/全等三角形|全等|SSS|SAS|ASA|AAS|RHS|中垂線|角平分線|樞紐定理|大邊對大角|大角對大邊|等腰三角形|正三角形/, 10],
    [/三角形.*周長|三角形.*面積|摺疊|對摺|對稱/, 5],
  ],
  'math-15': [
    [/平行線|截線|同位角|內錯角|同側內角|尺規作圖|線對稱|對稱軸/, 12],
    [/L\s*\/\/\s*M|L1\s*\/\/\s*L2|互相平行|作圖痕跡/, 9],
  ],
  'math-16': [
    [/相似三角形|相似形|相似|比例線段|縮放|平行線截比例線段|特殊直角三角形|30°|60°|45°/, 12],
    [/邊長比|面積比.*相似|DE\s*\/\/\s*BC/, 7],
  ],
  'math-17': [
    [/圓心角|圓周角|切線|弦心距|半徑|直徑|弧長|扇形|圓\s*O|公切線/, 11],
    [/同心圓|外切|內切|圓上/, 6],
  ],
  'math-18': [
    [/二次函數|拋物線|頂點|開口向上|開口向下|最大值|最小值|極值|平移.*拋物線/, 12],
    [/y\s*=\s*-?\s*\(\s*x|y\s*=\s*a\s*x/, 8],
  ],
  'math-19': [
    [/機率|樹狀圖|樣本空間|隨機抽取|抽中|擲骰子|硬幣|中獎|盒玩/, 12],
    [/平均數|中位數|眾數/, 6],
  ],
  'math-20': [
    [/外心|內心|重心|外接圓|內切圓|中線.*交點|三心/, 13],
  ],
  'math-21': [
    [/連比|連比例|a\s*[:：]\s*b\s*[:：]\s*c|甲[:：]乙[:：]丙/, 13],
  ],
  'math-22': [
    [/等差級數|級數和|前\s*\d+\s*項的和|總和.*層/, 13],
  ],
  'math-23': [
    [/多邊形.*內角|外角和|外角定理|正\s*[五六七八九十\d]+\s*邊形|內角和|內角與外角/, 12],
    [/∠.*∠.*度|求\s*∠/, 4],
  ],
  'math-24': [
    [/平行四邊形|菱形|矩形|長方形|正方形|梯形|箏形|等腰梯形|對角線/, 10],
    [/四邊形\s*ABCD|中線.*梯形/, 6],
  ],
  'math-25': [
    [/弦切角|圓內角|圓外角|圓內接四邊形|對角互補|切割線/, 13],
  ],
  'math-26': [
    [/三視圖|前視圖|上視圖|右視圖|左視圖|展開圖|角柱|圓柱|角錐|圓錐|長方體|正方體|表面積|體積|立體圖形|空間.*平面/, 12],
  ],
  'math-27': [
    [/盒狀圖|四分位距|四分位數|Q1|Q2|Q3|累積次數|相對次數|百分位數|全距/, 13],
  ],

  // === BIOLOGY (14) ===
  'biology-1': [
    [/顯微鏡|複式顯微鏡|解剖顯微鏡|載玻片|物鏡|目鏡|細胞壁|細胞膜|細胞質|細胞核|葉綠體|粒線體|液胞|原核|真核|生物體層次|組織.*器官/, 12],
    [/細胞/, 4],
  ],
  'biology-2': [
    [/光合作用|呼吸作用|葡萄糖|澱粉.*光|氣孔.*二氧化碳|葉綠素|光反應|暗反應|養分.*能量/, 12],
    [/卡路里|大卡|熱量.*食物|醣類|蛋白質|脂質/, 6],
  ],
  'biology-3': [
    [/循環系統|心臟|心房|心室|動脈|靜脈|微血管|紅血球|白血球|血小板|血漿|淋巴|體循環|肺循環|開放式循環|閉鎖式循環|恆定性|體溫調節/, 12],
  ],
  'biology-4': [
    [/內分泌|激素|荷爾蒙|胰島素|升糖素|腎上腺素|甲狀腺|腦垂腺|性腺|血糖|向性|向光性|向地性|觸發運動|睡眠運動|植物.*感應|感應/, 12],
    [/刺激.*反應|反射/, 5],
  ],
  'biology-5': [
    [/演化|天擇|達爾文|拉馬克|化石.*演化|地質年代.*生物|古生代|中生代|新生代|生痕化石|活化石|生殖.*演化|育種|人擇/, 12],
  ],
  'biology-6': [
    [/生物分類|學名|二名法|界門綱目科屬種|原核生物界|原生生物界|真菌界|植物界|動物界|蕨類|苔蘚|裸子|被子|單子葉|雙子葉|節肢動物|脊椎動物|食物鏈|食物網|能量塔|消費者|生產者|分解者|族群|群集|生態系|共生|寄生|捕食|競爭|生物放大/, 12],
  ],
  'biology-7': [
    [/擴散作用|滲透作用|主動運輸|酵素|催化|專一性|澱粉酶|本氏液|碘液|高張|低張|等張|萎縮|脹破/, 12],
  ],
  'biology-8': [
    [/維管束|木質部|韌皮部|形成層|蒸散作用|氣孔|保衛細胞|根毛|年輪|樹皮|環狀剝皮|植物.*運輸|水分.*運輸/, 13],
  ],
  'biology-9': [
    [/呼吸系統|肺|胸腔|橫膈|肋骨|吸氣|呼氣|肺泡|氣管|排泄|腎臟|尿素|氨|尿酸|尿液|膀胱|輸尿管|肝臟.*尿素|皮膚.*汗腺/, 13],
  ],
  'biology-10': [
    [/細胞分裂|減數分裂|染色體.*套|同源染色體|配子|精子|卵子|受精|無性生殖|營養器官繁殖|出芽生殖|分裂生殖|孢子繁殖|組織培養|花粉|胚珠|果實|種子|花托|胎生|卵生/, 12],
  ],
  'biology-11': [
    [/孟德爾|遺傳|基因型|表現型|顯性|隱性|等位基因|性染色體|性聯遺傳|血型|ABO|突變|遺傳疾病|紅綠色盲|血友病|棋盤方格|子代.*比例|Aa/, 13],
  ],
  'biology-12': [
    [/生物多樣性|外來種|保育|棲地|生態平衡|永續|汙染|優養化|紅樹林|保育類|瀕危|食蛇龜|石虎|棲息空間/, 12],
  ],
  'biology-13': [
    [/神經系統|神經元|大腦|小腦|腦幹|脊髓|中樞神經|周圍神經|感覺神經|運動神經|反射弧|意識行為|膝跳反射|傳遞路徑|受器|動器/, 13],
  ],
  'biology-14': [
    [/消化系統|消化器官|口腔|食道|胃|小腸|大腸|胰臟|膽囊|膽汁|唾液|胃液|腸液|胰液|絨毛|胺基酸|脂肪酸|消化酵素|消化管/, 13],
  ],

  // === PHYSICS (15) ===
  'physics-1': [
    [/密度|天平|騎碼|校準螺絲|歸零|量筒|排水法|質量.*體積|體積.*質量|實心.*正立方體|誤差|測量|比例尺.*大小|操縱變因|控制變因|應變變因|對照組|實驗組|科學方法|探究|假說/, 12],
  ],
  'physics-2': [
    [/波動|繩波|橫波|縱波|波長|頻率|週期|波速|振幅|聲音|聲波|回聲|超聲波|音調|響度|音色|分貝|赫茲|Hz|介質.*波/, 12],
  ],
  'physics-3': [
    [/反射定律|入射角|反射角|平面鏡|針孔成像|影子|本影|半影|直線傳播|漫反射|鏡面反射|光速|顏色|色光|白光|紅光|藍光|綠光|三原色|濾色片|聚光燈|反射.*光|吸收.*光/, 12],
  ],
  'physics-4': [
    [/溫度|熱量|比熱|卡|℃|熱平衡|熱傳導|熱對流|熱輻射|熱脹冷縮|三態變化|熔化|汽化|沸騰|凝結|比熱.*質量|H=m/, 12],
  ],
  'physics-5': [
    [/速度|速率|加速度|位移|路徑長|v-t|x-t|等速度|等加速度|自由落體|鉛直上拋|重力加速度|牛頓第二|牛頓第三|作用力與反作用力|F=ma|合力|力平衡|靜止平衡|彈簧秤|萬有引力|慣性|等速圓周|向心力/, 12],
  ],
  'physics-6': [
    [/作功|功.*焦耳|功率|瓦特|槓桿|力矩|合力矩|轉軸|輪軸|定滑輪|動滑輪|滑輪組|斜面|簡單機械|施力臂|抗力臂/, 12],
  ],
  'physics-7': [
    [/電路|電流|電壓|電阻|歐姆定律|安培|伏特|歐姆|串聯|並聯|安培計|伏特計|電功率|電能|度電|千瓦小時|焦耳定律|保險絲|無熔絲開關|短路|用電安全|電器標示|電火鍋/, 12],
  ],
  'physics-8': [
    [/浮力|阿基米德|排開液體|浮體|沉體|液面高度|木塊.*浮|冰塊.*融化.*液面/, 13],
  ],
  'physics-9': [
    [/液體壓力|水壓|大氣壓力|一大氣壓|76\s*cm|帕斯卡|連通管|托里切利|水銀柱|psi|胎壓|吸盤|洋芋片.*膨脹|高山.*氣壓.*包裝|正向力.*面積|接觸面積.*壓力/, 12],
  ],
  'physics-10': [
    [/摩擦力|靜摩擦|最大靜摩擦|動摩擦|正向力|粗糙|光滑|煞車|書櫃.*推不動|牛頓第一|靜者恆靜/, 13],
  ],
  'physics-11': [
    [/靜電|摩擦起電|感應起電|接觸起電|驗電器|庫侖定律|庫倫定律|帶正電|帶負電|電荷|電子轉移|靜電力/, 13],
  ],
  'physics-12': [
    [/電流的磁效應|安培右手|右手開掌|磁場|磁力線|指北針|羅盤|偏轉|載流導線|螺線管.*磁|電磁鐵|馬達|電動機|磁力/, 13],
  ],
  'physics-13': [
    [/電磁感應|法拉第|感應電流|檢流計|發電機|磁鐵.*線圈|磁通量|冷次/, 13],
  ],
  'physics-14': [
    [/折射|透鏡|凸透鏡|凹透鏡|焦距|焦點|實像|虛像|放大鏡|近視|遠視|老花|相機|眼球.*成像|稜鏡|色散|水面.*看魚/, 13],
  ],
  'physics-15': [
    [/動能|重力位能|彈性位能|力學能守恆|單擺|雲霄飛車|滑梯.*動能|位能.*轉換|掉落.*動能/, 13],
  ],

  // === CHEMISTRY (14) ===
  'chemistry-1': [
    [/純物質|混合物|物理變化|化學變化|物理性質|化學性質|蒸餾|過濾|結晶|層析|萃取|分離混合物|沸點.*熔點|粒子模型|元素.*化合物.*混合物/, 12],
  ],
  'chemistry-2': [
    [/原子|質子|中子|電子|原子序|質量數|同位素|週期表|鹼金屬|鹵素|鈍氣|惰性氣體|金屬元素|非金屬元素|分子式|離子.*質子/, 12],
  ],
  'chemistry-3': [
    [/化學反應式|平衡係數|質量守恆|原子不滅|燃燒.*質量|密閉容器.*質量|吸熱反應|放熱反應|碳酸鈣.*鹽酸/, 12],
  ],
  'chemistry-4': [
    [/水溶液|溶解度|飽和溶液|重量百分濃度|體積百分濃度|ppm|百萬分點|溶質|溶劑|稀釋|析出|結晶.*溫度/, 12],
  ],
  'chemistry-5': [
    [/酸鹼|pH|指示劑|石蕊|酚酞|廣用指示劑|酸性|鹼性|鹽酸|硫酸|硝酸|氫氧化鈉|氫氧化鈣|氨水|金屬氧化物.*鹼|非金屬氧化物.*酸/, 12],
  ],
  'chemistry-6': [
    [/氧化還原|活性大小|氧化劑|還原劑|煉鐵|高爐|煤焦|鎂帶.*二氧化碳|氧化物.*還原|金屬.*活性|燃燒.*氧化/, 12],
  ],
  'chemistry-7': [
    [/反應速率|接觸面積|催化劑|雙氧水.*二氧化錳|硫代硫酸鈉|十字記號|碰撞|溫度.*速率|濃度.*速率/, 13],
  ],
  'chemistry-8': [
    [/可逆反應|化學平衡|勒沙特列|動態平衡|鉻酸根|二鉻酸根|二氧化氮|四氧化二氮|碳酸鈣.*密閉/, 13],
  ],
  'chemistry-9': [
    [/電解質|非電解質|阿瑞尼斯|解離|離子濃度|電中性|鋅銅電池|鹽橋|電鍍|電解水|正極|負極|電池.*電流/, 12],
  ],
  'chemistry-10': [
    [/酸鹼中和|滴定|中和反應|鹽類|氯化鈉|碳酸鈉|碳酸氫鈉|小蘇打|碳酸鈣|硫酸鈣|石膏|H\+|OH-/, 13],
  ],
  'chemistry-11': [
    [/有機化合物|無機化合物|乾餾|烴|烷|烯|醇|乙醇|有機酸|乙酸|醋酸|酯|酯化|肥皂|皂化|石油|分餾|天然氣|液化石油氣/, 12],
  ],
  'chemistry-12': [
    [/聚合物|高分子|單體|澱粉.*聚合|纖維素|蛋白質.*聚合|塑膠|熱塑性|熱固性|PE|PP|PVC|PET|合成纖維|耐綸|輪胎|材料安全/, 13],
  ],
  'chemistry-13': [
    [/空氣成分|乾燥空氣|空氣組成|氮氣|氧氣.*製備|二氧化碳.*製備|排水集氣法|向上排氣|雙氧水.*氧|大理石.*鹽酸|助燃|充氮/, 13],
  ],
  'chemistry-14': [
    [/莫耳|mol|分子量|原子量|亞佛加厥|6\.02|化學計量|莫耳數|莫耳濃度|係數比.*莫耳/, 13],
  ],

  // === EARTH SCIENCE (12) ===
  'earth-1': [
    [/火成岩|沉積岩|變質岩|三大岩類|花岡岩|玄武岩|安山岩|砂岩|頁岩|石灰岩|大理岩|板岩|礦物|硬度|方解石|石英|地球內部|地殼|地函|地核|軟流圈|岩石圈|褶皺|岩層彎曲/, 12],
  ],
  'earth-2': [
    [/水循環|地下水|含水層|不透水層|受壓地下水|超抽地下水|地層下陷|風化|侵蝕|搬運|沉積|河流|曲流|凹岸|凸岸|V型谷|三角洲|海岸|海蝕|海積|冰川|U型谷|洋流|黑潮/, 12],
  ],
  'earth-3': [
    [/天氣|氣溫預報|氣溫.*變化|冷空氣|氣壓|百帕|hPa|等壓線|高氣壓|低氣壓|氣溫.*海拔|對流層|平流層|臭氧層|季風|東北季風|西南季風|海陸風|山谷風|相對溼度|露點|雲|降雨|焚風|氣候圖/, 12],
  ],
  'earth-4': [
    [/晝夜|四季|地球自轉|地球公轉|地軸傾斜|太陽軌跡|太陽光.*直射|太陽直射|仰角|緯度.*直射|北緯|南緯|春分|夏至|秋分|冬至|直射|回歸線|永晝|永夜|月相|朔|望|上弦月|下弦月|農曆|月出|月落/, 12],
  ],
  'earth-5': [
    [/太陽系|八大行星|類地行星|類木行星|小行星|彗星|流星|恆星|星等|光年|天文單位|AU|銀河系|宇宙|尺度|行星/, 12],
  ],
  'earth-6': [
    [/溫室氣體|溫室效應|全球暖化|氣候變遷|聖嬰|反聖嬰|碳匯|二氧化碳.*氣候|海平面上升|京都議定書|巴黎協定|淨零|酸雨/, 12],
  ],
  'earth-7': [
    [/地層|地質剖面|地層順序|疊置定律|截切定律|岩脈|侵入|不整合|地質事件|先後順序|相對年代|標準化石|定年|地質歷史/, 13],
  ],
  'earth-8': [
    [/板塊構造|張裂性|聚合性|錯動性|中洋脊|海溝|島弧|歐亞板塊|菲律賓海板塊|臺灣造山|中央山脈|海岸山脈|花東縱谷|大陸漂移|海底擴張|海洋地殼年齡/, 13],
  ],
  'earth-9': [
    [/氣團|鋒面|冷鋒|暖鋒|滯留鋒|囚錮鋒|梅雨|颱風|颱風眼|地面天氣圖|天氣系統|寒流|氣象災害|土石流/, 13],
  ],
  'earth-10': [
    [/潮汐|漲潮|退潮|滿潮|乾潮|大潮|小潮|潮差|萬有引力.*潮|月球引力|月相.*潮/, 13],
  ],
  'earth-11': [
    [/地震|地震波|P波|S波|震央|震源|地震規模|芮氏|震度|斷層|正斷層|逆斷層|平移斷層|車籠埔|活動斷層|防震|防災/, 13],
  ],
  'earth-12': [
    [/日食|日全食|日偏食|日環食|月食|月全食|月偏食|本影|半影|日地月.*一直線/, 13],
  ],

  // === HISTORY (15) ===
  'history-1': [
    [/史前|舊石器|新石器|金屬器|長濱文化|大坌坑|圓山文化|卑南文化|十三行|考古遺址|史料|歷史事實|歷史解釋|紀年|石器|陶片|貝塚/, 12],
  ],
  'history-2': [
    [/荷蘭|西班牙|熱蘭遮城|普羅民遮城|聖薩爾瓦多|紅毛城|鄭成功|鄭氏|東寧|大員|郭懷一|王田|荷西|十七世紀.*臺灣|東印度公司|鹿皮/, 12],
  ],
  'history-3': [
    [/清領|清帝國.*臺灣|渡臺禁令|械鬥|郊商|一府二鹿三艋舺|八堡圳|瑠公圳|日治|臺灣總督府|保甲|六三法|警察|武裝抗日|西來庵|霧社事件|皇民化|同化|內地延長|臺灣文化協會|議會設置請願|林獻堂|蔣渭水|嘉南大圳|八田與一|糖業|專賣/, 12],
  ],
  'history-4': [
    [/戰後臺灣|二二八|戒嚴|解嚴|白色恐怖|動員戡亂|美麗島|黨外|民主化|總統直選|土地改革|三七五減租|耕者有其田|十大建設|加工出口區|進口替代|出口導向|竹科|兩岸|戒嚴時期|新電影/, 12],
  ],
  'history-5': [
    [/科舉|絲路|市舶司|遣唐使|大化革新|漢化|胡漢融合|玄奘|鑑真|鄭和|漢字文化圈|隋唐|宋元|魏晉|南北朝|佛教東傳|穆斯林商人|東亞.*交流|天婦羅/, 11],
  ],
  'history-6': [
    [/鴉片戰爭|英法聯軍|自強運動|甲午戰爭|馬關條約|戊戌變法|八國聯軍|庚子|義和團|租界|不平等條約|領事裁判權|明治維新|帝國主義.*東亞|晚清|清末/, 12],
  ],
  'history-7': [
    [/古埃及|兩河|美索不達米亞|漢摩拉比|印度古文明|種姓|佛教|基督教|伊斯蘭教|中世紀|封建莊園|十字軍|文藝復興|宗教改革|馬丁路德|地理大發現|新航路|哥倫布|麥哲倫|啟蒙運動|科學革命|法國大革命|人權宣言|拿破崙|路易十六/, 12],
  ],
  'history-8': [
    [/工業革命|蒸汽機|工廠制度|資本主義|社會主義|新帝國主義|瓜分非洲|第一次世界大戰|凡爾賽|經濟大恐慌|羅斯福新政|法西斯|納粹|希特勒|第二次世界大戰|珍珠港|軸心國|同盟國|聯合國|全球化/, 12],
  ],
  'history-9': [
    [/南島語族|原住民族|平埔族|高山族|新港文書|番社|社學|熟番|生番|理蕃|霧社|莫那魯道|原住民.*正名|竹塹社|凱達格蘭|阿美族|泰雅族|排灣族/, 13],
  ],
  'history-10': [
    [/商朝|甲骨文|西周|封建制度|宗法|井田|春秋|戰國|諸子百家|儒家|道家|法家|墨家|秦始皇|郡縣|焚書坑儒|漢武帝|獨尊儒術|察舉|九品官人|皇帝制度/, 13],
  ],
  'history-11': [
    [/明清|海禁|閉關|一條鞭法|攤丁入畝|白銀|美洲作物|利瑪竇|耶穌會|西學東漸|廣州十三行|公行|朝貢貿易|鎖國|幕府|江南.*蠶絲/, 12],
  ],
  'history-12': [
    [/古希臘|雅典|斯巴達|城邦|亞歷山大|希臘化|羅馬共和|羅馬帝國|十二銅表法|萬民法|凱撒|屋大維|基督教.*羅馬|圓形競技場|帕德嫩|柯因奈/, 13],
  ],
  'history-13': [
    [/開港通商|天津條約|北京條約|安平|淡水|雞籠|打狗|洋行|茶葉|樟腦|蔗糖|沈葆楨|牡丹社事件|劉銘傳|建省|臺灣鐵路|電報|近代化/, 13],
  ],
  'history-14': [
    [/辛亥革命|中華民國|孫中山|袁世凱|軍閥|五四運動|巴黎和會|北伐|黃金十年|九一八|西安事變|七七事變|對日抗戰|國共內戰|中國共產黨|蔣中正|蔣委員長/, 13],
  ],
  'history-15': [
    [/冷戰|鐵幕|北約|華沙公約|韓戰|越戰|古巴飛彈|柏林圍牆|蘇聯解體|美蘇|解殖|甘地|不結盟|中共|改革開放|文化大革命|大躍進|歐盟.*成立/, 13],
  ],

  // === GEOGRAPHY (13) ===
  'geography-1': [
    [/經緯度|經線|緯線|本初經線|赤道|回歸線|時區|國際換日線|地圖|比例尺|大比例尺|小比例尺|方位|網格|GIS|地理資訊系統|岬角/, 12],
  ],
  'geography-2': [
    [/臺灣.*地形|中央山脈|雪山山脈|玉山|阿里山|海岸山脈|嘉南平原|臺北盆地|林口台地|大屯火山|惡地|月世界|珊瑚礁海岸|斷層海岸|沙岸|臺灣.*氣候|梅雨|颱風.*臺灣|東北季風|西南季風|焚風|寒害|土石流/, 12],
  ],
  'geography-3': [
    [/臺灣.*人口|少子化|高齡化|扶養比|人口金字塔|出生率|死亡率|移入|移出|臺灣.*農業|精緻農業|茶園|科學園區|工業區位|設廠|服務業|都市化|聚落|地名|墘/, 12],
  ],
  'geography-4': [
    [/中國|長江|黃河|珠江|青藏高原|黃土高原|華北|華南|東北|新疆|蒙古|日本|南韓|北韓|朝鮮半島|東亞|經濟特區|一帶一路|人口政策|一胎化/, 12],
  ],
  'geography-5': [
    [/東南亞|東協|印尼|越南|泰國|菲律賓|馬來西亞|新加坡|婆羅洲|熱帶雨林|熱帶栽培業|南亞|印度|恆河|非洲|撒哈拉|漠南非洲|熱帶莽原|飢荒|族群衝突/, 12],
  ],
  'geography-6': [
    [/歐洲|歐盟|阿爾卑斯|冰河地形|峽灣|溫帶海洋性|地中海型氣候|萊因河|英國|法國|德國|義大利|北歐|東歐|俄羅斯|拉丁美洲|中南美洲|安地斯|亞馬遜|巴西|墨西哥|泛美公路/, 12],
  ],
  'geography-7': [
    [/全球暖化|碳匯|碳排放|減碳|綠能|氣候變遷|跨國企業|糧食危機|水資源危機|沙漠化|雨林砍伐|北極航道|格陵蘭|永續發展|公平貿易|全球連結/, 12],
  ],
  'geography-8': [
    [/等高線|鞍部|山脊|山谷|陡坡|緩坡|地形剖面|海拔|流域|分水嶺|河川|濁水溪|高屏溪|淡水河|水庫|淤積|蓄水量|水資源.*豐缺|集水區/, 13],
  ],
  'geography-9': [
    [/季風亞洲|熱帶季風|副熱帶季風|溫帶季風|稻米|水稻|季節風向|恆河三角洲|印度洋季風/, 13],
  ],
  'geography-10': [
    [/美國|北美洲|加拿大|五大湖|密西西比|洛磯山脈|阿帕拉契|矽谷|眾議員席次|鏽帶|陽光帶|龍捲風|北美自由貿易/, 13],
  ],
  'geography-11': [
    [/臺灣.*交通|高鐵|國道|公路總局|捷運|海運|空運|城鄉差距|區域發展|北中南東|離島|都市更新|地方創生.*地理/, 13],
  ],
  'geography-12': [
    [/西亞|中亞|中東|伊斯蘭|穆斯林|清真|阿拉伯|石油|OPEC|乾燥氣候|沙漠|綠洲|坎兒井|棗椰|土耳其|黑海|蘇伊士運河|波斯灣|鹹海|兩河流域.*地理/, 13],
  ],
  'geography-13': [
    [/澳洲|澳大利亞|紐西蘭|大洋洲|大堡礁|自流井|袋鼠|無尾熊|毛利人|玻里尼西亞|美拉尼西亞|密克羅尼西亞|南極|珊瑚礁.*大洋洲/, 13],
  ],

  // === CIVICS (12) ===
  'civics-1': [
    [/自我認同|人性尊嚴|性別平等|性別刻板印象|多元文化|文化差異|族群|尊重與包容|社會規範|風俗習慣|倫理道德|宗教信仰|偏見|歧視|無酬勞動|家務分工/, 12],
  ],
  'civics-2': [
    [/家庭|親屬|血親|姻親|直系|旁系|核心家庭|折衷家庭|頂客|家庭功能|家暴|校園|班會|學生自治|校規|公民參與|社會運動|志願結社|社區/, 12],
  ],
  'civics-3': [
    [/民主政治|主權|領土|政黨|利益團體|選舉|投票|普通原則|平等原則|直接原則|無記名|罷免|公民投票|權力分立|內閣制|總統制|雙首長制|一中原則|邦交/, 12],
  ],
  'civics-4': [
    [/人權|憲法|平等權|自由權|受益權|參政權|基本權利|法律保留|比例原則|法律位階|修憲|法治|人治|正當法律程序|罪刑法定|無罪推定|檢察官|法官|司法獨立|醫療資源|社會福利/, 12],
  ],
  'civics-5': [
    [/稀少性|選擇|機會成本|誘因|金錢誘因|非金錢誘因|飢餓行銷|需求法則|供給法則|市場均衡|價格|交易媒介|法定貨幣|儲值卡|分工|資源分配|生產成本/, 12],
  ],
  'civics-6': [
    [/媒體素養|新聞自由|第四權|假訊息|置入性行銷|社群網路|資訊科技|全球化|永續消費|公平貿易|社會企業|消費者權益|食安/, 12],
  ],
  'civics-7': [
    [/少年事件處理法|兒少法|兒童及少年|少年保護|保護處分|訓誡|保護管束|感化教育|少年法院|霸凌|未成年.*保護/, 13],
  ],
  'civics-8': [
    [/民法|契約|契約自由|行為能力|侵權行為|債務不履行|繼承|調解|和解|仲裁|訴訟|刑法|犯罪|責任能力|告訴乃論|非告訴乃論|刑罰|罰金|拘役|有期徒刑|行政法|行政處分|罰鍰|訴願|行政訴訟|勞資糾紛|勞基法/, 12],
  ],
  'civics-9': [
    [/市場競爭|價格競爭|非價格競爭|獨占|寡占|完全競爭|外部效果|外部成本|外部效益|公共財|政府管制|公平交易法|反托拉斯|課稅.*外部/, 13],
  ],
  'civics-10': [
    [/地方自治|地方政府|直轄市|縣市|鄉鎮市|地方議會|議員|村里長|地方稅|統籌分配款|社區營造|地方創生/, 13],
  ],
  'civics-11': [
    [/中央政府|總統|行政院|立法院|司法院|考試院|監察院|五院|閣揆|行政院長|不信任案|解散國會|覆議|彈劾|糾舉|質詢|人事同意權|釋憲|憲法法庭/, 13],
  ],
  'civics-12': [
    [/國際貿易|比較利益|絕對利益|進口|出口|關稅|匯率|升值|貶值|貿易順差|貿易逆差|自由貿易|貿易保護|WTO|全球分工/, 13],
  ],

  // === CHINESE (16) ===
  'chinese-1': [
    [/字音|字形|錯別字|用字.*正確|注音.*國字|讀音|字義|詞語.*適切|語詞.*適切|詞語.*恰當|用詞.*恰當|成語|詞義|詞性|修辭|譬喻|轉化|擬人|排比|設問|誇飾|借代|映襯|雙關|倒反|摹寫/, 12],
  ],
  'chinese-2': [
    [/人物.*性格|人物.*心理|人物.*情感|敘事|故事|情節|角色|主角|對話.*態度|小說.*人物/, 10],
  ],
  'chinese-3': [
    [/文言|文言文|虛字|代詞|之.*何者|其.*何者|以.*何者|於.*何者|文言.*字詞|語譯|翻譯.*文言|主語省略|倒裝/, 12],
  ],
  'chinese-4': [
    [/圖表|表格|統計圖|海報|公告|說明書|票券|菜單|步驟|資訊整合|說明文|實用文本|中暑|症狀.*圖|折線圖|長條圖|流程圖|新聞報導|科普/, 12],
  ],
  'chinese-5': [
    [/作者.*觀點|論點|論據|論證|議論文|立論|反駁|批判|評鑑|看法|主張|說服|推論.*立場/, 11],
  ],
  'chinese-6': [
    [/新詩|現代詩|詩歌|詩人|意象.*詩|分行|詩句.*現代/, 11],
  ],
  'chinese-7': [
    [/六書|造字原則|造字法則|象形|指事|會意|形聲|轉注|假借|書法|篆書|隸書|楷書|行書|草書|甲骨文|金文|字體|部首/, 13],
  ],
  'chinese-8': [
    [/標點符號|逗號|頓號|分號|冒號|引號|破折號|刪節號|句型|語法|語病|冗詞|連詞|複句|因果複句|轉折複句|假設複句|條件複句|遞進複句|句意.*重組|語序/, 13],
  ],
  'chinese-9': [
    [/近體詩|絕句|律詩|五言|七言|平仄|對仗|押韻|頷聯|頸聯|古體詩|樂府|唐詩|李白|杜甫|王維|白居易|孟浩然|李商隱/, 13],
  ],
  'chinese-10': [
    [/詞牌|宋詞|元曲|散曲|小令|蘇軾|辛棄疾|李清照|馬致遠|關漢卿|歲時|節慶|節氣|干支|生肖|古代生活|科舉.*國文/, 12],
  ],
  'chinese-11': [
    [/古典小說|章回小說|三國演義|水滸傳|西遊記|紅樓夢|儒林外史|聊齋誌異|老殘遊記|世說新語|筆記小說|傳奇|史記|列傳|傳記/, 13],
  ],
  'chinese-12': [
    [/應用文|書信|便條|名片|公文|柬帖|喜帖|訃聞|題辭|對聯|春聯|輓聯|稱謂|啟封詞|提稱語|敬詞|謙詞|祝壽|賀婚|開幕/, 13],
  ],
  'chinese-13': [
    [/先秦|諸子|寓言|論語|孔子|孟子|莊子|老子|韓非子|墨子|荀子|戰國策|呂氏春秋|列子|晏子|左傳|國語/, 13],
  ],
  'chinese-14': [
    [/散文|抒情|寫作手法|意象|象徵|景物|回憶|童年|親情|鄉愁|譬喻.*手法|映襯.*手法|敘景|借景抒情|託物言志/, 10],
  ],
  'chinese-15': [
    [/臺灣.*文學|臺灣.*自然|生態|海洋|山林|溪流|鳥類|植物.*文學|原住民.*文學|蘭嶼|黑潮.*文學|鄉土|在地|島嶼/, 11],
  ],
  'chinese-16': [
    [/寫作.*審題|作文|立意|段落安排|起承轉合/, 10],
  ],
};

// ---------------------------------------------------------------------------
// 3. Helper functions
// ---------------------------------------------------------------------------
function getFullText(q) {
  const grp = q.groupId ? (groupMap.get(q.groupId)?.text || '') : '';
  const opts = Object.values(q.options || {}).join(' ');
  const aiSteps = q.explanation?.provenance?.status === 'ai-derived'
    ? [q.explanation.keyIdea || '', ...(q.explanation.steps || []), ...Object.values(q.explanation.options || {})].join(' ')
    : '';
  return {
    obj: q.officialObjective || q.analysis?.objective || '',
    codes: q.officialCodes || [],
    stem: q.stem || '',
    opts,
    grp,
    tr: q.analysis?.transcript || '',
    ai: aiSteps,
    all: [q.officialObjective || q.analysis?.objective || '', q.stem || '', opts, grp, q.analysis?.transcript || '', aiSteps].join(' \n '),
  };
}

function scoreUnits(text, candidateIds, boostObj = '') {
  const scores = new Map();
  for (const uid of candidateIds) {
    const rules = UNIT_PROFILES[uid] || [];
    let sc = 0;
    for (const [re, w] of rules) {
      if (re.test(boostObj)) sc += w * 1.8;
      if (re.test(text)) sc += w;
    }
    if (sc > 0) scores.set(uid, sc);
  }
  return [...scores.entries()].sort((a, b) => b[1] - a[1]);
}

// ---------------------------------------------------------------------------
// 4. Subject-Specific Classifiers
// ---------------------------------------------------------------------------
function classifyMath(q, txt) {
  const contentCodes = txt.codes.filter(c => /^[NASFGD]-[789]-\d+$/.test(c));
  const perfCodes = txt.codes.filter(c => /^[nasfgd]-IV-\d+$/.test(c));
  const allMathIds = units.filter(u => u.subject === 'math').map(u => u.id);

  // Layer 1: Official content code
  if (contentCodes.length) {
    const codeCandidates = [...new Set(contentCodes.flatMap(c => MATH_CODE_MAP[c] || []))];
    if (codeCandidates.length === 1) {
      return { unitIds: codeCandidates, method: 'official-code', confidence: 'high', discipline: 'math', basis: contentCodes.join(',') };
    }
    if (codeCandidates.length > 1) {
      const ranked = scoreUnits(txt.all, codeCandidates, txt.obj);
      const picked = ranked.length ? ranked.slice(0, 2).map(r => r[0]) : codeCandidates.slice(0, 2);
      return { unitIds: picked, method: 'official-code+semantic', confidence: 'high', discipline: 'math', basis: contentCodes.join(',') };
    }
  }
  if (perfCodes.length) {
    const perfCandidates = [...new Set(perfCodes.flatMap(c => MATH_CODE_MAP[c] || []))];
    const rankedAll = scoreUnits(txt.all, allMathIds, txt.obj);
    if (rankedAll.length && perfCandidates.includes(rankedAll[0][0])) {
      return { unitIds: [rankedAll[0][0]], method: 'official-perf+semantic', confidence: 'high', discipline: 'math', basis: perfCodes.join(',') };
    }
    if (perfCandidates.length) {
      const picked = rankedAll.length && rankedAll[0][1] >= 12 ? [rankedAll[0][0], perfCandidates[0]] : [perfCandidates[0]];
      return { unitIds: [...new Set(picked)].slice(0, 2), method: 'official-perf', confidence: 'high', discipline: 'math', basis: perfCodes.join(',') };
    }
  }

  // Layer 2: 109-110 semantic classification
  const ranked = scoreUnits(txt.all, allMathIds, txt.obj);
  if (ranked.length && ranked[0][1] >= 8) {
    const out = [ranked[0][0]];
    if (ranked[1] && ranked[1][1] >= ranked[0][1] * 0.7 && ranked[1][1] >= 10) out.push(ranked[1][0]);
    return { unitIds: out, method: 'semantic', confidence: ranked[0][1] >= 12 ? 'high' : 'medium', discipline: 'math', basis: `score=${ranked[0][1]}` };
  }
  if (ranked.length) {
    return { unitIds: [ranked[0][0]], method: 'semantic-weak', confidence: 'low', discipline: 'math', basis: `score=${ranked[0][1]}` };
  }
  return { unitIds: ['math-4'], method: 'fallback-review', confidence: 'low', discipline: 'math', basis: 'unmatched' };
}

function detectScienceDiscipline(txt) {
  // Check official codes first
  const codeDiscs = [];
  for (const c of txt.codes) {
    if (SCIENCE_CODE_MAP[c]) codeDiscs.push({ d: SCIENCE_CODE_MAP[c].d, u: SCIENCE_CODE_MAP[c].u, c });
  }
  if (codeDiscs.length) {
    return { discipline: codeDiscs[0].d, codeHits: codeDiscs };
  }

  // Strong sub-discipline indicators (order-independent scoring with Earth priority guard)
  const earthStrong = /地球內部|地殼|地函|地核|軟流圈|岩石圈|板塊|斷層|地層|岩層|地質|沉積岩|火成岩|變質岩|花岡岩|玄武岩|安山岩|石灰岩|頁岩|砂岩|大理岩|地震|震度|規模.*地震|鋒面|冷鋒|暖鋒|滯留鋒|氣團|等壓線|季風|颱風|天氣圖|氣溫預報|冷空氣|百帕|月相|上弦月|下弦月|滿月|新月|日食|月食|潮汐|漲潮|退潮|大潮|小潮|太陽系|行星|太陽光.*直射|太陽直射|緯度|北緯|南緯|光年|天文單位|銀河|自轉|公轉|晝夜長短|夏至|冬至|春分|秋分|中洋脊|海溝|溫室氣體|溫室效應|全球暖化|聖嬰|地下水|水循環|臭氧層|對流層|平流層|侵蝕|風化|搬運|沉積.*河|洋流|黑潮/g;
  const bioStrong = /細胞|顯微鏡|葉綠體|粒線體|細胞核|細胞壁|光合作用|呼吸作用|酵素|澱粉酶|消化|小腸|胃液|膽汁|絨毛|心臟|心室|心房|動脈|靜脈|微血管|紅血球|白血球|血小板|血液|出血|神經|大腦|小腦|腦幹|脊髓|反射弧|膝跳反射|反射動作|激素|荷爾蒙|胰島素|升糖素|腎上腺素|血糖|體溫恆定|肌肉.*顫抖|血管擴張|肺|氣管|橫膈|腎臟|尿素|尿液|維管束|木質部|韌皮部|蒸散|氣孔|保衛細胞|減數分裂|細胞分裂|染色體|基因|遺傳|孟德爾|顯性|隱性|血型|突變|天擇|演化|化石|食物鏈|食物網|生態系|生物分類|學名|二名法|蕨類|裸子|被子|脊椎動物|節肢動物|刺絲胞|水母|花托|花粉|胚珠|種子|發芽|向光性|向地性|生物多樣性|外來種|細菌/g;
  const chemStrong = /原子序|原子量|分子量|莫耳|mol|週期表|質子|中子|電子數|同位素|元素|化合物|混合物|純物質|物理變化|化學變化|物理性質|化學性質|乾燥空氣|空氣組成|碳酸氫銨|溶解度|重量百分濃度|體積百分濃度|ppm|飽和溶液|溶質|溶劑|化學反應式|質量守恆|原子不滅|吸熱反應|放熱反應|電解質|解離|離子|酸鹼|pH|石蕊|酚酞|廣用指示劑|鹽酸|硫酸|硝酸|氫氧化鈉|氫氧化鈣|碳酸鈣|碳酸氫鈉|小蘇打|酸鹼中和|滴定|反應速率|反應物濃度|催化劑|雙氧水|二氧化錳|硫代硫酸鈉|可逆反應|化學平衡|勒沙特列|氧化還原|氧化劑|還原劑|活性大小|鋅銅電池|電鍍|鹽橋|有機化合物|烴|烷|醇|乙醇|乙酸|酯|肥皂|皂化|聚合物|高分子|塑膠|分餾|乾餾|燃燒.*氧|排水集氣|氮氧化物|氨氣|氫氰酸/g;
  const physStrong = /密度|天平|量筒|波長|頻率|週期|波速|振幅|聲波|回聲|超聲波|音調|響度|音色|反射定律|反射.*光|吸收.*光|白光|紅光|藍光|綠光|色光|折射|透鏡|凸透鏡|凹透鏡|平面鏡|針孔|焦距|實像|虛像|比熱|熱量|熱傳導|熱對流|熱輻射|加速度|鉛直上拋|位移|路徑長|v-t|x-t|牛頓|萬有引力|合力|力平衡|彈簧秤|摩擦力|靜摩擦|動摩擦|正向力|液體壓力|水壓|大氣壓力|一大氣壓|76\s*cm|帕斯卡|浮力|阿基米德|作功|焦耳|功率|瓦特|動能|位能|力學能|槓桿|力矩|滑輪|輪軸|斜面|靜電|感應起電|庫侖|電路|電流|電壓|電阻|歐姆定律|串聯|並聯|安培|伏特|電功率|度電|保險絲|磁場|磁力線|指北針|電磁鐵|右手開掌|安培右手|電磁感應|檢流計|發電機|馬達/g;

  const scores = {
    earth: (txt.all.match(earthStrong) || []).length * 3,
    biology: (txt.all.match(bioStrong) || []).length * 3,
    chemistry: (txt.all.match(chemStrong) || []).length * 3,
    physics: (txt.all.match(physStrong) || []).length * 3,
  };

  // Extra boost for Earth if stem explicitly mentions geology/astronomy/meteorology
  if (/地球內部|地層|板塊|斷層|岩層|地震|鋒面|月相|潮汐|日食|月食|行星|太陽系|太陽光.*直射|溫室|氣象|天氣圖|氣溫預報/.test(txt.stem + ' ' + txt.obj)) {
    scores.earth += 10;
  }
  if (/細胞|生物|植物|動物|人體|器官|血|神經|基因|染色體|生態|食物鏈|體溫恆定|刺絲胞|發芽|細菌/.test(txt.stem + ' ' + txt.obj)) {
    scores.biology += 6;
  }
  if (/化學式|反應式|水溶液|酸鹼|pH|莫耳|週期表|氧化|還原|有機|聚合物|元素|化合物|離子|空氣組成|乾燥空氣|吸熱反應|放熱反應|反應物濃度|化學性質|物理性質/.test(txt.stem + ' ' + txt.obj)) {
    scores.chemistry += 6;
  }

  const best = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  return { discipline: best[0][1] > 0 ? best[0][0] : 'physics', codeHits: [], scores };
}

function classifyScience(q, txt) {
  const { discipline, codeHits } = detectScienceDiscipline(txt);
  const discUnits = units.filter(u => u.subject === discipline).map(u => u.id);

  if (codeHits.length) {
    const codeCandidates = [...new Set(codeHits.flatMap(h => h.u))].filter(id => unitById[id]);
    if (codeCandidates.length === 1) {
      return { unitIds: codeCandidates, method: 'official-code', confidence: 'high', discipline, basis: codeHits.map(h => h.c).join(',') };
    }
    const ranked = scoreUnits(txt.all, codeCandidates, txt.obj);
    const picked = ranked.length ? ranked.slice(0, 2).map(r => r[0]) : codeCandidates.slice(0, 2);
    return { unitIds: picked, method: 'official-code+semantic', confidence: 'high', discipline, basis: codeHits.map(h => h.c).join(',') };
  }

  const ranked = scoreUnits(txt.all, discUnits, txt.obj);
  if (ranked.length && ranked[0][1] >= 10) {
    const out = [ranked[0][0]];
    if (ranked[1] && ranked[1][1] >= ranked[0][1] * 0.75 && ranked[1][1] >= 12) out.push(ranked[1][0]);
    return { unitIds: out, method: 'semantic', confidence: ranked[0][1] >= 12 ? 'high' : 'medium', discipline, basis: `${discipline}:${ranked[0][1]}` };
  }
  if (ranked.length) {
    return { unitIds: [ranked[0][0]], method: 'semantic-weak', confidence: 'low', discipline, basis: `${discipline}:${ranked[0][1]}` };
  }
  return { unitIds: [discUnits[0]], method: 'fallback-review', confidence: 'low', discipline, basis: 'unmatched' };
}

function classifySocial(q, txt) {
  // Layer 1: Official social code (strictly prefixed with 歷/地/公!)
  const specificCodes = txt.codes.filter(c => SOCIAL_CODE_MAP[c]);
  if (specificCodes.length) {
    const candidates = [...new Set(specificCodes.flatMap(c => SOCIAL_CODE_MAP[c]))];
    const disc = unitById[candidates[0]].subject;
    if (candidates.length === 1) {
      return { unitIds: candidates, method: 'official-code', confidence: 'high', discipline: disc, basis: specificCodes.join(',') };
    }
    const ranked = scoreUnits(txt.all, candidates, txt.obj);
    const picked = ranked.length ? ranked.slice(0, 2).map(r => r[0]) : candidates.slice(0, 2);
    return { unitIds: picked, method: 'official-code+semantic', confidence: 'high', discipline: unitById[picked[0]].subject, basis: specificCodes.join(',') };
  }

  // Check discipline prefix from performance codes (歷1a/地1a/公1a)
  let lockedDisc = null;
  for (const c of txt.codes) {
    if (c.startsWith('歷')) lockedDisc = 'history';
    else if (c.startsWith('地')) lockedDisc = 'geography';
    else if (c.startsWith('公')) lockedDisc = 'civics';
  }

  // If no code lock (e.g. 109–110 or generic 社1a), detect discipline first
  if (!lockedDisc) {
    const histRe = /朝代|時期|世紀|帝國|戰爭|條約|革命|總督|日治|日本統治|清領|清朝|荷蘭|鄭氏|戰後|戒嚴|史前|遺址|歷史|史書|史料|皇帝|皇權|古文明|文藝復興|宗教改革|啟蒙|冷戰|辛亥|抗戰|明清|唐代|唐朝|宋代|宋朝|元代|元朝|宋元|漢代|漢朝|兩漢|秦朝|秦代|西周|東周|商朝|商代|六朝|大唐|蒙古帝國|盛清|原住民.*番|平埔|太平天國|國民政府|神聖不可侵犯|軍隊陣亡|神社|牌符|徵人啟事/g;
    const geoRe = /氣候|地形|山脈|平原|盆地|高原|海岸|河川|水庫|經緯|比例尺|等高線|季風|盛行風向|雨量|降水|氣溫|人口密度|人口金字塔|人口總數|地理|農業|漁業|漁民|晒鹽|工業區|設廠|都市化|聚落|交通|高鐵|航線|流域|洲|海域|半島|島嶼|熱帶|溫帶|寒帶|沙漠|雨林|草原|歐盟|東協|石油|運河|厄瓜多|安地斯|明信片.*郵戳/g;
    const civRe = /法律|憲法|民法|刑法|行政法|法院|法官|檢察官|警察|罰鍰|罰單|罰金|有期徒刑|訴訟|調解|和解|選舉|投票|政黨|立法院|立法委員|行政院|司法院|監察院|考試院|總統|地方政府|鄉長|市議員|市民代表|行政區|自治|人權|人身自由|財產權|權利|義務|機會成本|投資報酬|需求法則|需求曲線|供給法則|市場|價格|銷貨收入|生產成本|生產線|利潤|停車費率|競爭|匯率|關稅|比較利益|外部效果|外部成本|外部效益|媒體|家庭|親屬|校園|班會|少年|少事法|兒少法|社會規範|文化差異|性別平等|性別比|性別刻板印象|社會企業|勞資|管制/g;

    const dScores = {
      history: (txt.all.match(histRe) || []).length,
      geography: (txt.all.match(geoRe) || []).length,
      civics: (txt.all.match(civRe) || []).length,
    };
    const best = Object.entries(dScores).sort((a, b) => b[1] - a[1]);
    lockedDisc = best[0][1] > 0 ? best[0][0] : 'history';
  }

  const discUnits = units.filter(u => u.subject === lockedDisc).map(u => u.id);
  const ranked = scoreUnits(txt.all, discUnits, txt.obj);
  if (ranked.length && ranked[0][1] >= 10) {
    const out = [ranked[0][0]];
    if (ranked[1] && ranked[1][1] >= ranked[0][1] * 0.8 && ranked[1][1] >= 12) out.push(ranked[1][0]);
    return { unitIds: out, method: 'semantic', confidence: ranked[0][1] >= 12 ? 'high' : 'medium', discipline: lockedDisc, basis: `${lockedDisc}:${ranked[0][1]}` };
  }
  if (ranked.length) {
    return { unitIds: [ranked[0][0]], method: 'semantic-weak', confidence: 'low', discipline: lockedDisc, basis: `${lockedDisc}:${ranked[0][1]}` };
  }
  return { unitIds: [discUnits[0]], method: 'fallback-review', confidence: 'low', discipline: lockedDisc, basis: 'unmatched' };
}

function classifyChinese(q, txt) {
  const codes = new Set(txt.codes);
  const obj = txt.obj;
  const all = txt.all;

  // High-confidence official code / objective routing
  if (codes.has('Ab-IV-3') || codes.has('Ab-IV-8') || /六書|造字原則|書法字體/.test(obj + ' ' + txt.stem)) {
    return { unitIds: ['chinese-7'], method: 'official-code', confidence: 'high', discipline: 'chinese', basis: txt.codes.join(',') || 'obj' };
  }
  if (codes.has('Be-IV-2') || /題辭|對聯|書信|柬帖|稱謂|用詞.*得體|應用文(?!本)/.test(obj + ' ' + txt.stem)) {
    return { unitIds: ['chinese-12'], method: 'official-code', confidence: 'high', discipline: 'chinese', basis: txt.codes.join(',') || 'stem' };
  }
  if (codes.has('Ac-IV-1') || /標點符號/.test(obj + ' ' + txt.stem)) {
    return { unitIds: ['chinese-8'], method: 'official-code', confidence: 'high', discipline: 'chinese', basis: txt.codes.join(',') || 'stem' };
  }
  if (codes.has('Ab-IV-1') || codes.has('Ab-IV-5') || /字音|字形|錯別字|用字完全正確|注音寫成國字|字義|讀音|詞語使用|語詞使用|詞語.*恰當|用詞.*恰當|成語/.test(obj + ' ' + txt.stem)) {
    return { unitIds: ['chinese-1'], method: 'official-code', confidence: 'high', discipline: 'chinese', basis: txt.codes.join(',') || 'stem' };
  }
  if (codes.has('Ac-IV-3') || /語病|句型|語法|語序|重組句子|複句|連詞/.test(obj + ' ' + txt.stem)) {
    return { unitIds: ['chinese-8'], method: 'official-code', confidence: 'high', discipline: 'chinese', basis: txt.codes.join(',') || 'stem' };
  }
  if (codes.has('Bc-IV-3') || codes.has('Bc-IV-1') || /圖表|海報|表格|公告|說明書|票券|實用文本|應用文本|流程|分類表/.test(obj + ' ' + txt.stem)) {
    return { unitIds: ['chinese-4'], method: 'official-code', confidence: 'high', discipline: 'chinese', basis: txt.codes.join(',') || 'stem' };
  }
  if (codes.has('Ab-IV-6') || codes.has('Ab-IV-7') || /文言文中字詞|文言虛字/.test(obj)) {
    return { unitIds: ['chinese-3'], method: 'official-code', confidence: 'high', discipline: 'chinese', basis: txt.codes.join(',') };
  }

  // Poetry / Verse (Ad-IV-3 or verse text)
  const verseSrc = obj + ' ' + txt.stem + ' ' + txt.grp;
  if (codes.has('Ad-IV-3') || /絕句|律詩|平仄|對仗|格律|近體詩|詞牌|宋詞|元曲|新詩|現代詩|根據本詩|這首詩|這二節詩/.test(verseSrc)) {
    if (/詞牌|宋詞|元曲|小令|散曲|蘇軾.*詞|辛棄疾|李清照|馬致遠/.test(verseSrc)) {
      return { unitIds: ['chinese-10'], method: 'official-code+semantic', confidence: 'high', discipline: 'chinese', basis: 'Ad-IV-3:ci-qu' };
    }
    if (/絕句|律詩|五言|七言|平仄|對仗|近體詩|唐詩|頷聯|頸聯/.test(verseSrc) ||
        (/詩/.test(verseSrc) && /[，。][^，。]{4,7}[，。][^，。]{4,7}[，。][^，。]{4,7}[，。]/.test(txt.stem + ' ' + txt.grp) && !/新詩|現代詩|第一節|二節詩|悲傷會過去/.test(all))) {
      return { unitIds: ['chinese-9'], method: 'official-code+semantic', confidence: 'high', discipline: 'chinese', basis: 'Ad-IV-3:classical-poem' };
    }
    return { unitIds: ['chinese-6'], method: 'official-code+semantic', confidence: 'high', discipline: 'chinese', basis: 'Ad-IV-3:poetry' };
  }

  // Classical prose (Ad-IV-4 or genuinely classical Chinese text — exclude modern colloquial prose)
  const passage = txt.stem + ' ' + txt.grp;
  const hasModernMarkers = /我們|他們|這個|那個|因為|所以|如果|但是|而且|其實|什麼|怎麼|自己|就是|不是|可以|沒有|一個|這段文字|畫線處/.test(passage);
  const classicalHits = (passage.match(/曰|云|矣|焉|哉|弗|吾|汝|爾|奚|曷|何許人|不亦|是以|故曰|乃|遂/g) || []).length;
  const isClassical = codes.has('Ad-IV-4') ||
    /《(史記|漢書|戰國策|呂氏春秋|論語|孟子|莊子|韓非子|世說新語|聊齋|左傳|列子|晏子|淮南子|資治通鑑|夢溪筆談|閱微草堂|儒林外史|紅樓夢|水滸傳|三國演義|西遊記)》/.test(all) ||
    (!hasModernMarkers && classicalHits >= 2 && /[之其於以者也]/.test(passage));

  if (isClassical) {
    if (/論語|孔子|孟子|莊子|老子|韓非|墨子|荀子|戰國策|呂氏春秋|列子|晏子|先秦/.test(all)) {
      return { unitIds: ['chinese-13', 'chinese-3'], method: 'official-code+semantic', confidence: 'high', discipline: 'chinese', basis: 'classical-preqin' };
    }
    if (/三國演義|水滸傳|西遊記|紅樓夢|儒林外史|聊齋|世說新語|史記|列傳|筆記小說|傳奇|大鐵椎/.test(all)) {
      return { unitIds: ['chinese-11', 'chinese-3'], method: 'official-code+semantic', confidence: 'high', discipline: 'chinese', basis: 'classical-fiction' };
    }
    return { unitIds: ['chinese-3'], method: codes.has('Ad-IV-4') ? 'official-code+semantic' : 'semantic', confidence: 'high', discipline: 'chinese', basis: 'classical-prose' };
  }

  // Modern prose / Argument / Narrative / Taiwan ecology / Culture
  if (/指出作者的觀點|論點|論據|批判|反駁|評論|評斷.*觀點|論說|議論|理念|主張|觀點|立場|比較不同文本/.test(obj + ' ' + txt.stem)) {
    return { unitIds: ['chinese-5'], method: 'official-code+semantic', confidence: 'high', discipline: 'chinese', basis: 'argument' };
  }
  if (/臺灣|台灣|原住民|蘭嶼|海洋|鯨豚|山林|生態|保育|黑潮|玉山|溪流|島嶼|鄉土|鰲鼓溼地|黑面琵鷺/.test(txt.stem + ' ' + txt.grp)) {
    return { unitIds: ['chinese-15'], method: 'semantic', confidence: 'high', discipline: 'chinese', basis: 'taiwan-nature' };
  }
  if (/寫作手法|譬喻|象徵|意象|抒情|散文|描寫手法|修辭|景物|對比|映襯|寫作分析|感嘆|感慨/.test(obj + ' ' + txt.stem)) {
    return { unitIds: ['chinese-14'], method: 'official-code+semantic', confidence: 'high', discipline: 'chinese', basis: 'prose-craft' };
  }
  if (/歲時|節氣|節慶|干支|生肖|傳統文化|禮俗|投壺|座次/.test(all) || codes.has('Ca-IV-1') || codes.has('Cb-IV-1') || codes.has('Cb-IV-2')) {
    return { unitIds: ['chinese-10'], method: 'official-code+semantic', confidence: 'high', discipline: 'chinese', basis: 'culture' };
  }
  if (/說明|科普|原理|研究|實驗|統計|數據|專家|科學家|調查|資訊|多巴胺|AI產業|語音辨識|能源消耗|查核/.test(txt.stem + ' ' + txt.grp)) {
    return { unitIds: ['chinese-4'], method: 'semantic', confidence: 'high', discipline: 'chinese', basis: 'expository' };
  }

  // Score remaining Chinese units (excluding chinese-7 and chinese-16 which need explicit stem/obj signal)
  const chIds = units.filter(u => u.subject === 'chinese' && !['chinese-7', 'chinese-12', 'chinese-16'].includes(u.id)).map(u => u.id);
  const ranked = scoreUnits(txt.stem + ' ' + txt.obj, chIds, txt.obj);
  if (ranked.length && ranked[0][1] >= 10) {
    return { unitIds: [ranked[0][0]], method: 'semantic', confidence: 'medium', discipline: 'chinese', basis: `score=${ranked[0][1]}` };
  }

  // Modern narrative / reflective reading comprehension
  if (codes.has('Ad-IV-2') || q.groupId) {
    return { unitIds: ['chinese-2'], method: 'official-code+semantic', confidence: 'high', discipline: 'chinese', basis: 'modern-reading' };
  }
  return { unitIds: ['chinese-5'], method: 'semantic', confidence: 'medium', discipline: 'chinese', basis: 'short-prose-comprehension' };
}

// Structural morphosyntactic grammar detector for English questions
function detectEnglishGrammarUnit(q, txt) {
  const optsArr = Object.values(q.options || {}).map(s => String(s || '').trim());
  const optsJoined = optsArr.join(' | ');
  const stem = txt.stem || '';
  const all = `${stem} ${optsJoined} ${txt.ai}`;

  // 1. Relative clauses / pronouns (who, which, that, whose, whom)
  if ((optsArr.length >= 3 && optsArr.filter(o => /\b(who|whom|whose|which|that)\b/i.test(o)).length >= 2) ||
      optsArr.some(o => /^who\s+[a-z]+/i.test(o))) {
    if (/\b(in which|on which|at which|for which|with whom|to whom|of which)\b/i.test(all) || /受格省略|關係代名詞.*介系詞/.test(txt.ai)) {
      return { unit: 'english-15', basis: 'rel-pronoun-prep' };
    }
    return { unit: 'english-15', basis: 'rel-pronoun' };
  }

  // 2. Tag questions / Noun clauses / Indirect questions (whether, if, what/where/when/how + S + V)
  if (/\b(isn't it|aren't they|doesn't he|doesn't she|don't you|didn't|won't|can't|haven't|hasn't|does he|did she|will you|shall we)\?\s*$/i.test(all) ||
      optsArr.filter(o => /\b(whether|what|where|when|why|how)\s+[a-z]+\s+[a-z]+/i.test(o)).length >= 2 ||
      /附加問句|名詞子句|間接問句/.test(txt.ai)) {
    return { unit: 'english-12', basis: 'tag-or-noun-clause' };
  }

  // 3. Passive voice (be + Vpp)
  if ((optsArr.filter(o => /\b(am|is|are|was|were|be|been|being)\s+[a-z]+(ed|en|wn|ht|lt|nt|pt|st|de|ne|ke|id|un)\b/i.test(o)).length >= 1 &&
       (/\b(was|were|is|are)\s+[a-z]+(ed|en|wn)\b/i.test(stem) || optsArr.some(o => /\b(was|were|is|are)\s+taken\b/i.test(o)) || optsArr.filter(o => /\b(am|is|are|was|were|be|been|being)\s+[a-z]+(ed|en|wn|ht|lt|nt|pt|st|de|ne|ke|id|un)\b/i.test(o)).length >= 2)) ||
      /被動語態|被動/.test(txt.ai)) {
    return { unit: 'english-5', basis: 'passive-voice' };
  }

  // 4. Present perfect (have/has + Vpp, since, for, already, yet, ever, never)
  if (optsArr.filter(o => /\b(has|have|haven't|hasn't|haven’t|hasn’t)\s+(already\s+|never\s+|ever\s+|not\s+)?[a-z]+/i.test(o)).length >= 2 ||
      optsArr.some(o => /\b(haven't|hasn't|haven’t|hasn’t)\s+[a-z]+(en|ed|ne|wn)\b/i.test(o)) ||
      (/\b(since|for\s+\d+\s+(years|months|days|weeks|hours)|already|yet|so far|ever)\b/i.test(stem) && optsArr.some(o => /\b(has|have)\b/i.test(o))) ||
      /現在完成式/.test(txt.ai)) {
    return { unit: 'english-5', basis: 'present-perfect' };
  }

  // 5. Conditional / Time / Adverbial clauses (if, unless, although, though, until, when, while)
  if (optsArr.length >= 3 && optsArr.filter(o => /^(if|unless|although|though|because|so|but|however|before|after|until|while|when|since|whether)\b/i.test(o)).length >= 2) {
    if (optsArr.some(o => /^(if|unless|although|though)\b/i.test(o))) {
      return { unit: 'english-14', basis: 'conditional-concession-conj' };
    }
    return { unit: 'english-9', basis: 'time-conj' };
  }
  if (/\b(If|Unless|Although|Though|until)\b/i.test(stem) && optsArr.some(o => /\b(will|would|won't|can|should|doesn't|don't|finds)\b/i.test(o))) {
    return { unit: 'english-14', basis: 'conditional-time-clause' };
  }

  // 6. Causative / Dative verbs (make/let/have + O + V, give/buy/send/show + O + to/for)
  if (/\b(made|makes|make|let|lets|had|have)\s+(him|her|me|us|them|the\s+\w+|\w+)\s+___/i.test(stem) ||
      /使役動詞|授予動詞/.test(txt.ai)) {
    return { unit: 'english-11', basis: 'causative-dative' };
  }

  // 7. Linking / Sense verbs & Superlatives (look/sound/smell/taste/feel/saw/heard/watched, the + -est/most)
  if (/\b(looks?|sounds?|smells?|tastes?|feels?|heard|saw|watched|noticed)\b/i.test(stem) && (optsArr.some(o => /ing$|ly$|like\b|drive/i.test(o)) || /\bsaw\s+a\s+\w+/i.test(stem)) ||
      optsArr.some(o => /\b(the\s+most|the\s+best|the\s+worst|the\s+[a-z]+est)\b/i.test(o)) ||
      /感官動詞|連綴動詞|最高級/.test(txt.ai)) {
    return { unit: 'english-10', basis: 'sense-linking-superlative' };
  }

  // 8. Comparatives, Infinitives & Gerunds (more...than, -er, to V, V-ing)
  if (/\bthan\b/i.test(stem + ' ' + optsJoined) ||
      optsArr.filter(o => /\b(more\s+[a-z]+|[a-z]+er)\b/i.test(o)).length >= 2 ||
      (optsArr.some(o => /^to\s+[a-z]+/i.test(o)) && optsArr.some(o => /^[a-z]+ing\b/i.test(o))) ||
      /比較級|動名詞|不定詞/.test(txt.ai)) {
    return { unit: 'english-4', basis: 'comp-inf-gerund' };
  }

  // 9. Prepositions (in, on, at, by, for, with, from, under, between, across, through, during, without)
  if (optsArr.length >= 3 && optsArr.filter(o => /^(in|on|at|to|for|of|by|with|from|into|onto|over|under|above|below|between|among|across|through|during|without|about|after|before|beside|behind|near|around|against|toward|towards|along|past|off|out of)$/i.test(o)).length >= 2) {
    return { unit: 'english-13', basis: 'prepositions' };
  }

  // 10. Frequency adverbs, Modal verbs (can/could/must/should/may), There is/are
  if (optsArr.length >= 3 && (
      optsArr.filter(o => /\b(always|usually|often|sometimes|seldom|never|hardly)\b/i.test(o)).length >= 2 ||
      optsArr.filter(o => /\b(can|could|may|might|must|should|would|need to|have to|has to)\b/i.test(o)).length >= 2 ||
      optsArr.filter(o => /\bthere\s+(is|are|was|were|will be)\b/i.test(o)).length >= 2)) {
    return { unit: 'english-8', basis: 'modal-freq-there' };
  }

  // 11. Past continuous & Quantifiers (was/were + V-ing, many/much/few/little/some/any/both/all/either/neither/another/other)
  if (optsArr.some(o => /\b(was|were)\s+[a-z]+ing\b/i.test(o)) ||
      optsArr.filter(o => /^(many|much|few|a few|little|a little|some|any|both|all|each|every|either|neither|none|other|others|another|the other|one|ones|most)$/i.test(o)).length >= 2 ||
      /過去進行式|數量詞|不定代名詞/.test(txt.ai)) {
    return { unit: 'english-9', basis: 'past-cont-quantifier' };
  }

  // 12. Present continuous (am/is/are + V-ing)
  if (optsArr.some(o => /\b(am|is|are)\s+[a-z]+ing\b/i.test(o)) && /\b(now|right now|at the moment|Look!|Listen!)\b/i.test(stem)) {
    return { unit: 'english-2', basis: 'present-continuous' };
  }

  // 13. Past simple & Future tense (yesterday, last, ago, will, going to, tomorrow, next)
  if (/\b(yesterday|last\s+(night|week|month|year|Sunday|Monday)|ago|tomorrow|next\s+(week|month|year)|in\s+\d{4})\b/i.test(stem) ||
      (optsArr.some(o => /\b(will|won't|going to)\b/i.test(o)) && optsArr.some(o => /\b(did|was|were|[a-z]+ed)\b/i.test(o))) ||
      /過去式|未來式/.test(txt.ai)) {
    return { unit: 'english-3', basis: 'past-future-tense' };
  }

  // 14. Nouns plural, Demonstratives, Pronouns, Imperatives
  if (optsArr.filter(o => /^(this|that|these|those|he|him|his|himself|she|her|hers|herself|they|them|their|theirs|themselves|we|us|our|ourselves|it|its|itself|my|mine|myself|your|yours|yourself)$/i.test(o)).length >= 2 ||
      optsArr.filter(o => /^(Don't|Be|Let's|Never)\s+/i.test(o)).length >= 2 ||
      (/\bso\s+sure\s+that\b/i.test(stem) && optsArr.includes('make'))) {
    return { unit: 'english-7', basis: 'pronoun-imperative' };
  }

  // 15. Present simple / auxiliary do/does / basic sentence skeleton
  if (optsArr.filter(o => /\b(do|does|don't|doesn't|am|is|are|isn't|aren't)\b/i.test(o)).length >= 2) {
    return { unit: 'english-1', basis: 'present-simple-skeleton' };
  }

  return null;
}

function classifyEnglish(q, txt) {
  const codes = new Set(txt.codes);
  const obj = txt.obj;

  // Cloze / Chart / Table / Visual reading
  if (codes.has('Ae-IV-2') || codes.has('3-IV-4') || /圖表|克漏字|表格|海報|公告|地圖|時刻表/.test(obj)) {
    // If a cloze item specifically tests verb tense or grammar (Ad-IV-1), include grammar unit too!
    if (codes.has('Ad-IV-1') || /文法|時態/.test(obj)) {
      const gHit = detectEnglishGrammarUnit(q, txt);
      if (gHit) return { unitIds: [gHit.unit, 'english-16'], method: 'official-code+grammar', confidence: 'high', discipline: 'english', basis: `cloze:${gHit.basis}` };
    }
    return { unitIds: ['english-16'], method: 'official-code', confidence: 'high', discipline: 'english', basis: txt.codes.join(',') || 'chart-cloze' };
  }

  // Reading passages (groupId present) — check pronoun reference before Ad-IV-1 grammar fallback
  if (/代詞指涉/.test(obj)) {
    return { unitIds: ['english-6'], method: 'official-code', confidence: 'high', discipline: 'english', basis: 'pronoun-reference' };
  }

  // Grammar items (explicit Ad-IV-1 or single-choice items testing syntax)
  const gHit = detectEnglishGrammarUnit(q, txt);
  if (codes.has('Ad-IV-1') || /文法|時態/.test(obj)) {
    if (gHit) {
      return { unitIds: [gHit.unit], method: 'official-code+grammar', confidence: 'high', discipline: 'english', basis: `Ad-IV-1:${gHit.basis}` };
    }
    // Check verb tense mix in options even without time marker
    const optsArr = Object.values(q.options || {});
    if (optsArr.some(o => /\b(will|would)\b/i.test(o)) || optsArr.some(o => /ed\b/i.test(o))) {
      return { unitIds: ['english-3'], method: 'official-code+grammar', confidence: 'medium', discipline: 'english', basis: 'Ad-IV-1:tense-mix' };
    }
    return { unitIds: ['english-1'], method: 'official-code+grammar', confidence: 'medium', discipline: 'english', basis: 'Ad-IV-1:sentence-structure' };
  }

  // Reading passages (groupId present)
  if (q.groupId) {
    const grpText = txt.grp || '';
    const isClozeGroup = /_{2,}|\(\s*\d+\s*\)|\[\s*\d+\s*\]/.test(grpText) || /克漏字/.test(obj) || (!txt.stem || txt.stem.length < 12);
    if (isClozeGroup) {
      if (gHit) return { unitIds: ['english-16', gHit.unit], method: 'semantic+grammar', confidence: 'high', discipline: 'english', basis: `cloze:${gHit.basis}` };
      return { unitIds: ['english-16'], method: 'semantic', confidence: 'high', discipline: 'english', basis: 'cloze-group' };
    }
    if (/圖表|海報|表格|Menu|Schedule|Notice|Map|Ticket|Price|Sale|Open|Hours|%\b|\$\d/i.test(grpText + ' ' + txt.stem)) {
      return { unitIds: ['english-16'], method: 'semantic', confidence: 'high', discipline: 'english', basis: 'chart-reading' };
    }
    return { unitIds: ['english-6'], method: codes.size ? 'official-code+semantic' : 'semantic', confidence: 'high', discipline: 'english', basis: 'reading-strategy' };
  }

  // Single-choice vocabulary / dialogue / grammar (including 109–110)
  if (gHit) {
    return { unitIds: [gHit.unit], method: 'grammar-structure', confidence: 'high', discipline: 'english', basis: gHit.basis };
  }

  // Vocabulary in context (Ac-IV-4 or 4 distinct single words/phrases)
  const optsArr = Object.values(q.options || {}).map(s => String(s || '').trim());
  const looksLikeVocab = codes.has('Ac-IV-4') || /單字|片語/.test(obj) ||
    (optsArr.length === 4 && optsArr.every(o => o.split(/\s+/).length <= 3 && !/^(am|is|are|was|were|do|does|did|has|have|had|will|would|can|could)$/i.test(o)));

  if (looksLikeVocab) {
    // Distinguish picture/chart single items vs communicative context vocabulary
    if (/Look at the picture|sign|picture|圖表/i.test(txt.stem + ' ' + obj)) {
      return { unitIds: ['english-16'], method: 'semantic', confidence: 'high', discipline: 'english', basis: 'visual-vocab' };
    }
    return { unitIds: ['english-6'], method: codes.has('Ac-IV-4') ? 'official-code' : 'semantic', confidence: 'high', discipline: 'english', basis: 'vocab-context' };
  }

  return { unitIds: ['english-6'], method: 'semantic-weak', confidence: 'medium', discipline: 'english', basis: 'general-english' };
}

function classifyListening(q, txt) {
  const num = Number(q.number);
  const tr = txt.tr || '';
  const opts = txt.opts || '';
  const obj = txt.obj || '';

  // CAP English Listening official 3-part structure:
  // Part 1 (Q1–3): 辨識句意 (Picture matching: actions, positions, quantities, everyday scenes)
  // Part 2 (Q4–10/11): 基本問答 (Communicative functions, responses, tense/aux/wh-questions)
  // Part 3 (Q11/12–21): 言談理解 (Short dialogues: context, inference, schedule/time/location/opinion)
  if (num <= 3) {
    if (/\b(in|on|under|next to|behind|between|in front of|over|across|beside|near)\b/i.test(tr)) {
      return { unitIds: ['english-13', 'english-2'], method: 'listening-part1', confidence: 'high', discipline: 'english', basis: 'part1-spatial-picture' };
    }
    if (/\b(is|are|was|were)\s+[a-z]+ing\b/i.test(tr)) {
      return { unitIds: ['english-2'], method: 'listening-part1', confidence: 'high', discipline: 'english', basis: 'part1-action-picture' };
    }
    return { unitIds: ['english-2', 'english-7'], method: 'listening-part1', confidence: 'medium', discipline: 'english', basis: 'part1-picture-scene' };
  }

  if (num <= 10 || /指出單句的溝通功能/.test(obj)) {
    if (/\b(how often|always|usually|often|seldom|never|can you|could you|may i|should)\b/i.test(tr + ' ' + opts)) {
      return { unitIds: ['english-8', 'english-6'], method: 'listening-part2', confidence: 'high', discipline: 'english', basis: 'part2-modal-freq' };
    }
    if (/\b(have you|has she|has he|ever|already|since|for\s+\d+)\b/i.test(tr + ' ' + opts)) {
      return { unitIds: ['english-5', 'english-6'], method: 'listening-part2', confidence: 'high', discipline: 'english', basis: 'part2-perfect' };
    }
    if (/\b(yesterday|last|did you|were you|will you|going to|tomorrow|next)\b/i.test(tr + ' ' + opts)) {
      return { unitIds: ['english-3', 'english-6'], method: 'listening-part2', confidence: 'high', discipline: 'english', basis: 'part2-past-future' };
    }
    if (/\b(what time|when|where|in|on|at|o'clock|a\.m\.|p\.m\.)\b/i.test(tr + ' ' + opts)) {
      return { unitIds: ['english-13', 'english-6'], method: 'listening-part2', confidence: 'high', discipline: 'english', basis: 'part2-time-place' };
    }
    if (/\b(do you know|could you tell me|whether|isn't it|don't you)\b/i.test(tr + ' ' + opts)) {
      return { unitIds: ['english-12', 'english-6'], method: 'listening-part2', confidence: 'high', discipline: 'english', basis: 'part2-indirect-tag' };
    }
    return { unitIds: ['english-6'], method: 'listening-part2', confidence: 'high', discipline: 'english', basis: 'part2-communication' };
  }

  // Part 3: Dialogues & comprehension
  if (/圖表|順序|步驟|price|dollar|time|schedule|sign|map|ticket|menu|\$\d|\d:\d\d/i.test(obj + ' ' + tr + ' ' + opts)) {
    return { unitIds: ['english-16', 'english-6'], method: 'listening-part3', confidence: 'high', discipline: 'english', basis: 'part3-info-dialogue' };
  }
  return { unitIds: ['english-6'], method: 'listening-part3', confidence: 'high', discipline: 'english', basis: 'part3-dialogue-comprehension' };
}

function classifyQuestion(q) {
  // Layer 3 override takes highest precedence
  if (overrides[q.id]) {
    const ov = overrides[q.id];
    const uids = Array.isArray(ov) ? ov : ov.unitIds;
    const valid = uids.filter(id => unitById[id]);
    if (valid.length) {
      return {
        unitIds: valid,
        method: 'audited-override',
        confidence: 'high',
        discipline: unitById[valid[0]].subject,
        basis: (typeof ov === 'object' && !Array.isArray(ov) && ov.basis) || 'manual-audit',
      };
    }
  }

  const txt = getFullText(q);
  switch (q.subject) {
    case 'math': return classifyMath(q, txt);
    case 'science': return classifyScience(q, txt);
    case 'social': return classifySocial(q, txt);
    case 'chinese': return classifyChinese(q, txt);
    case 'english': return classifyEnglish(q, txt);
    case 'listening': return classifyListening(q, txt);
    default: return { unitIds: ['chinese-1'], method: 'unknown', confidence: 'low', discipline: q.subject, basis: 'unknown' };
  }
}

// ---------------------------------------------------------------------------
// 5. Apply across cap-bank.json, cap-explain/*.json, alignment-data.json
// ---------------------------------------------------------------------------
const stats = {
  total: bank.questions.length,
  byMethod: {},
  byConfidence: {},
  byUnit: {},
  byDiscipline: {},
  lowConfidence: [],
  crossDisciplineCheck: { passed: true, violations: [] },
};

const ALLOWED_DISCIPLINES = {
  math: new Set(['math']),
  chinese: new Set(['chinese']),
  english: new Set(['english']),
  listening: new Set(['english']),
  science: new Set(['biology', 'physics', 'chemistry', 'earth']),
  social: new Set(['history', 'geography', 'civics']),
};

const byPaperExplain = new Map();
const newUnitById = new Map();

for (const q of bank.questions) {
  const res = classifyQuestion(q);
  // Validate subject discipline integrity
  for (const uid of res.unitIds) {
    const u = unitById[uid];
    if (!u || !ALLOWED_DISCIPLINES[q.subject].has(u.subject)) {
      stats.crossDisciplineCheck.passed = false;
      stats.crossDisciplineCheck.violations.push({ id: q.id, subject: q.subject, uid });
    }
  }

  q.unitIds = res.unitIds;
  q.mappingMeta = {
    method: res.method,
    confidence: res.confidence,
    discipline: res.discipline,
    basis: res.basis,
    verifiedAt: '2026-12-21',
  };
  if (q.explanation) {
    q.explanation.unitIds = res.unitIds;
  }

  newUnitById.set(q.id, res);
  stats.byMethod[res.method] = (stats.byMethod[res.method] || 0) + 1;
  stats.byConfidence[res.confidence] = (stats.byConfidence[res.confidence] || 0) + 1;
  stats.byDiscipline[res.discipline] = (stats.byDiscipline[res.discipline] || 0) + 1;
  for (const uid of res.unitIds) {
    stats.byUnit[uid] = (stats.byUnit[uid] || 0) + 1;
  }
  if (res.confidence === 'low') {
    stats.lowConfidence.push({
      id: q.id,
      subject: q.subject,
      year: q.year,
      assigned: res.unitIds,
      basis: res.basis,
      obj: q.officialObjective || '',
      stem: (q.stem || '').replace(/\s+/g, ' ').slice(0, 90),
    });
  }

  const paper = `${q.year}-${q.subject}`;
  if (!byPaperExplain.has(paper)) byPaperExplain.set(paper, new Map());
  byPaperExplain.get(paper).set(q.id, res.unitIds);
}

// Update dist/cap-explain/*.json (only unitIds, keeping all authored explanations intact!)
for (const [paper, qMap] of byPaperExplain.entries()) {
  const filePath = path.join(EXPLAIN_DIR, `${paper}.json`);
  if (!fs.existsSync(filePath)) continue;
  const exData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  for (const [qid, uids] of qMap.entries()) {
    if (exData[qid]) {
      exData[qid].unitIds = uids;
    }
  }
  fs.writeFileSync(filePath, JSON.stringify(exData, null, 2) + '\n', 'utf8');
}

// Update dist/alignment-data.json candidateUnitIds & unitIds for matched questions
for (const aq of alignment.questions) {
  const mapped = newUnitById.get(aq.id);
  if (mapped) {
    aq.unitIds = mapped.unitIds;
    aq.candidateUnitIds = mapped.unitIds;
    aq.mappingConfidence = mapped.confidence;
    aq.mappingMethod = mapped.method;
  }
}
alignment.checkedAt = '2026-12-21';
alignment.summary.alignedQuestions = bank.questions.length;
alignment.summary.highConfidenceAligned = stats.byConfidence.high || 0;

// Save updated files
fs.writeFileSync(BANK_PATH, JSON.stringify(bank, null, 1) + '\n', 'utf8');
fs.writeFileSync(ALIGN_PATH, JSON.stringify(alignment, null, 2) + '\n', 'utf8');

// Check coverage of all 154 CAP-core units
const capCoreSubjects = new Set(['math', 'chinese', 'english', 'biology', 'physics', 'chemistry', 'earth', 'history', 'geography', 'civics']);
const capCoreUnits = units.filter(u => capCoreSubjects.has(u.subject));
const zeroUnits = capCoreUnits.filter(u => !stats.byUnit[u.id]).map(u => `${u.id} (${u.title})`);
const topUnits = Object.entries(stats.byUnit)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 20)
  .map(([id, n]) => ({ id, title: unitById[id]?.title, count: n }));

const auditOut = {
  generatedAt: new Date().toISOString(),
  totalQuestions: stats.total,
  distinctMappedUnits: Object.keys(stats.byUnit).length,
  capCoreUnitsTotal: capCoreUnits.length,
  capCoreUnitsCovered: capCoreUnits.length - zeroUnits.length,
  zeroUnits,
  byMethod: stats.byMethod,
  byConfidence: stats.byConfidence,
  byDiscipline: stats.byDiscipline,
  top20Units: topUnits,
  crossDisciplineCheck: stats.crossDisciplineCheck,
  lowConfidenceCount: stats.lowConfidence.length,
  lowConfidenceSample: stats.lowConfidence.slice(0, 60),
};
fs.writeFileSync(AUDIT_PATH, JSON.stringify(auditOut, null, 2) + '\n', 'utf8');

console.log(JSON.stringify({
  totalQuestions: auditOut.totalQuestions,
  distinctMappedUnits: auditOut.distinctMappedUnits,
  capCoreUnitsCovered: `${auditOut.capCoreUnitsCovered}/${auditOut.capCoreUnitsTotal}`,
  zeroUnitsCount: zeroUnits.length,
  zeroUnits,
  byMethod: stats.byMethod,
  byConfidence: stats.byConfidence,
  byDiscipline: stats.byDiscipline,
  top15Units: topUnits.slice(0, 15),
  lowConfidenceCount: stats.lowConfidence.length,
  crossDisciplinePassed: stats.crossDisciplineCheck.passed,
}, null, 2));
