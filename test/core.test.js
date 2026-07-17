import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateStats, exportMarkdown, parseCsv, recordsToDays } from '../core.js';

test('CSV parser accepts quoted fields and plan formats', () => {
  const csv='date,workout,exercise,order,target_sets,target_reps,target_weight,notes\n2026-08-03,Push,"Bench, Barbell",1,3,8-12,60,"Slow, controlled"';
  const records=parseCsv(csv);
  assert.equal(records[0].exercise,'Bench, Barbell');
  assert.equal(records[0].notes,'Slow, controlled');
  const days=recordsToDays(records);
  assert.equal(days.length,1);
  assert.equal(days[0].exercises[0].sets.length,3);
});

test('CSV parser rejects missing columns and invalid values', () => {
  assert.throws(()=>parseCsv('date,exercise\n2026-01-01,Squat'),/Missing columns/);
  assert.throws(()=>parseCsv('date,exercise,target_sets,target_reps\nwrong,Squat,0,nope'),/invalid date/);
});

test('stats include only recorded working sets', () => {
  const days=[{exercises:[{name:'Bench',sets:[{reps:'5',weight:'100'},{reps:'',weight:'100'},{reps:'10',weight:'50'}]}]}];
  const stats=calculateStats(days);
  assert.equal(stats.sets,2);
  assert.equal(stats.reps,15);
  assert.equal(stats.volume,1000);
  assert.equal(stats.byExercise[0].bestWeight,100);
  assert.equal(stats.byExercise[0].bestReps,10);
});

test('Markdown export is chronological, explicit, and LLM readable', () => {
  const days=[{date:'2026-02-02',name:'B',exercises:[]},{date:'2026-02-01',name:'A',exercises:[{name:'Squat',targetReps:'5',targetWeight:'80',notes:'',sets:[{reps:'5',weight:'80',rpe:'8'}]}]}];
  const output=exportMarkdown(days,'kg',[]);
  assert.ok(output.indexOf('2026-02-01')<output.indexOf('2026-02-02'));
  assert.match(output,/Weight unit: kg/);
  assert.match(output,/\| 1 \| 5 \| 80 \| 8 \|/);
});
