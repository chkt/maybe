import * as assert from 'node:assert';
import { describe, it } from 'mocha';
import * as async from '../../source/flow/async.js';
import * as root from '../../source/flow/index.js';
import * as sync from '../../source/flow/sync.js';


describe('module', () => {
	it('should expose public functions', () => {
		assert.strictEqual(root.and, sync.and);
		assert.strictEqual(root.or, sync.or);
		assert.strictEqual(root.resultIf, sync.resultIf);
		assert.strictEqual(root.resultIfAsync, async.resultIf);
		assert.strictEqual(root.failureIf, sync.failureIf);
		assert.strictEqual(root.failureIfAsync, async.failureIf);
		assert.strictEqual(root.onResult, sync.onResult);
		assert.strictEqual(root.onResultReport, sync.onResultReport);
		assert.strictEqual(root.onFailure, sync.onFailure);
		assert.strictEqual(root.onFailureReport, sync.onFailureReport);
		assert.strictEqual(root.andAsync, async.and);
		assert.strictEqual(root.orAsync, async.or);
		assert.strictEqual(root.onResultAsync, async.onResult);
		assert.strictEqual(root.onResultReportAsync, async.onResultReport);
		assert.strictEqual(root.onFailureAsync, async.onFailure);
		assert.strictEqual(root.onFailureReportAsync, async.onFailureReport);
	});
});
