/**
 * Every course file, in the order the site lists them inside each subject.
 * `npm run new-course` adds the line for you. src/data/courses/_template.js explains the fields.
 */
import networkingFundamentals from './networking-fundamentals.js';
import cybersecurityBasics from './cybersecurity-basics.js';
import gameDesignPython from './game-design-python.js';
import gameMath from './game-math.js';
import dataAiLiteracy from './data-ai-literacy.js';
import algebra1 from './algebra-1.js';
import itSupport from './it-support.js';

export const COURSES = [
  networkingFundamentals,
  cybersecurityBasics,
  itSupport,
  gameDesignPython,
  gameMath,
  dataAiLiteracy,
  algebra1,
];
