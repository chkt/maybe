import * as assert from 'node:assert';
import { describe, it } from 'mocha';
import {
	and,
	failureIf, onFailure,
	onFailureReport, onResult,
	onResultReport,
	or,
	resultIf
} from '../../source/flow/sync.js';
import { Failure, Result, createFailure, createResult } from '../../source/maybe.js';
import { CardinalMessage, MessageSeverity, createCardinalMessage, resolveMessageValue } from '../../source/message.js';


/* eslint-disable @typescript-eslint/no-magic-numbers */


describe('and', () => {
	it('should process a Result', () => {
		const f0 = createFailure('f0');
		const f1 = createFailure('f1');
		const f2 = createFailure('f2');
		const f3 = createFailure('f3');

		const resFn:(v:string) => Result<string> =
			value => createResult(
				`${ value }bar`,
				[ f2, f3 ]
			);
		const failFn:(v:string) => Failure =
			value => createFailure(
				`${ value }baz`,
				MessageSeverity.fatal,
				[ f2, f3 ]
			);

		assert.deepStrictEqual(
			and(resFn, createResult('foo', [ f0, f1 ])),
			createResult('foobar', [ f0, f1, f2, f3 ])
		);
		assert.deepStrictEqual(
			and(failFn, createResult('foo', [ f0, f1 ])),
			createFailure('foobaz', MessageSeverity.fatal, [ f0, f1, f2, f3 ])
		);
		assert.deepStrictEqual(
			and(resFn, createFailure('bang', MessageSeverity.warn, [ f1, f0 ])),
			createFailure('bang', MessageSeverity.warn, [ f1, f0 ])
		);
		assert.deepStrictEqual(
			and(failFn, createFailure('bang', MessageSeverity.warn, [ f1, f0 ])),
			createFailure('bang', MessageSeverity.warn, [ f1, f0 ])
		);
	});
});

describe('or', () => {
	it('should process a Failure', () => {
		const f0 = createFailure('f0');
		const f1 = createFailure('f1');
		const f2 = createFailure('f2');
		const f3 = createFailure('f3');
		const f = createFailure('foo', MessageSeverity.warn, [ f0, f1 ]);

		const resFn:(v:Failure) => Result<string> =
			value => createResult(
				`${ String(resolveMessageValue(value)) }bar`,
				[ f2, f3 ]
			);
		const failFn:(v:Failure) => Failure =
			value => createFailure(
				`${ String(resolveMessageValue(value)) }baz`,
				MessageSeverity.fatal,
				[ f2, f3 ]
			);

		assert.deepStrictEqual(
			or(resFn, createResult('foo', [ f0, f1 ])),
			createResult('foo', [ f0, f1 ])
		);
		assert.deepStrictEqual(
			or(failFn, createResult('foo', [ f0, f1 ])),
			createResult('foo', [ f0, f1 ])
		);
		assert.deepStrictEqual(
			or(resFn, f),
			createResult('foobar', [ f, f2, f3 ])
		);
		assert.deepStrictEqual(
			or(failFn, f),
			createFailure('foobaz', MessageSeverity.fatal, [ f, f2, f3 ])
		);
	});
});

describe('failureIf', () => {
	it('should create a Failure from a Result', () => {
		const f0 = createFailure('f0');
		const f1 = createFailure('f1');
		const f2 = createFailure('f2', MessageSeverity.warn, [ f0, f1 ]);
		const r1 = createResult('r1', [ f1, f0 ]);

		const cond = (value:string) : boolean => value === 'r0';
		const create = (value:string) : Failure<string> => createFailure(`f3-${ value }`);

		assert.strictEqual(failureIf(cond, create, f2), f2);
		assert.deepStrictEqual(failureIf(cond, create, createResult('r0', [ f1, f0 ])), {
			text : 'f3-r0',
			severity : MessageSeverity.error,
			messages : [ f1, f0 ]
		});
		assert.strictEqual(failureIf(cond, create, r1), r1);
	});
});

describe('resultIf', () => {
	it('should create a Result from a Failure', () => {
		const f0 = createFailure('f0');
		const f1 = createFailure('f1');
		const f2 = createFailure('f2', MessageSeverity.warn, [ f0, f1 ]);
		const f3 = createFailure('f3', MessageSeverity.warn, [ f2 ]);
		const r1 = createResult('r1', [ f1, f0 ]);

		const cond = (failure:Failure) : boolean => resolveMessageValue(failure) !== 'f2';
		const create = (failure:Failure) : Result<string> => createResult(`r-${ resolveMessageValue(failure) as string }`);

		assert.strictEqual(resultIf(cond, create, f2), f2);
		assert.deepStrictEqual(resultIf(cond, create, f3), {
			value : 'r-f3',
			messages : [ f3 ]
		});
		assert.strictEqual(resultIf(cond, create, r1), r1);
	});
});

describe('onResult', () => {
	it('should call a function for Results', () => {
		let called = 0b00;

		function call(v:number) : void {
			// eslint-disable-next-line no-bitwise
			called |= v;
		}

		onResult(call, createResult(0b01));
		onResult(call, createCardinalMessage(0b10));

		assert.strictEqual(called, 0b01);
	});
});

describe('onResultReport', () => {
	it('should call a function for Results', () => {
		const f0 = createFailure('f0');
		const f1 = createFailure('f1');
		const f2 = createFailure('f2', MessageSeverity.warn, [ f1, f0 ]);
		const r2 = createResult('r2', [ f0, f1 ]);
		const f3 = createFailure('f3');
		const f4 = createFailure('f4');
		const f5 = createFailure('f5', MessageSeverity.warn, [ f3, f4 ]);
		const r5 = createResult('r5', [ f4, f3 ]);

		assert.deepStrictEqual(onResultReport(() => r5, r2), {
			value : 'r2',
			messages : [ f0, f1, f4, f3 ]
		});
		assert.deepStrictEqual(onResultReport(() => f5, r2), {
			value : 'r2',
			messages : [ f0, f1, f5 ]
		});
		assert.deepStrictEqual(onResultReport(() => r5, f2), {
			text : 'f2',
			severity : MessageSeverity.warn,
			messages : [ f1, f0 ]
		});
		assert.deepStrictEqual(onResultReport(() => f5, f2), {
			text : 'f2',
			severity : MessageSeverity.warn,
			messages : [ f1, f0 ]
		});
	});
});

describe('onFailure', () => {
	it('should call a function for Failures', () => {
		let called = 0b00;

		function call(v:CardinalMessage) : void {
			// eslint-disable-next-line no-bitwise
			called |= v.code;
		}

		onFailure(call, createResult(0b01));
		onFailure(call, createCardinalMessage(0b10));

		assert.strictEqual(called, 0b10);
	});
});

describe('onFailureReport', () => {
	it('should call a function for Failures', () => {
		const f0 = createFailure('f0');
		const f1 = createFailure('f1');
		const f2 = createFailure('f2', MessageSeverity.warn, [ f1, f0 ]);
		const r2 = createResult('r2', [ f0, f1 ]);
		const f3 = createFailure('f3');
		const f4 = createFailure('f4');
		const f5 = createFailure('f5', MessageSeverity.warn, [ f3, f4 ]);
		const r5 = createResult('r5', [ f4, f3 ]);

		assert.deepStrictEqual(onFailureReport(() => r5, r2), {
			value : 'r2',
			messages : [ f0, f1 ]
		});
		assert.deepStrictEqual(onFailureReport(() => f5, r2), {
			value : 'r2',
			messages : [ f0, f1 ]
		});
		assert.deepStrictEqual(onFailureReport(() => r5, f2), {
			text : 'f2',
			severity : MessageSeverity.warn,
			messages : [ f1, f0, f4, f3 ]
		});
		assert.deepStrictEqual(onFailureReport(() => f5, f2), {
			text : 'f2',
			severity : MessageSeverity.warn,
			messages : [ f1, f0, f5 ]
		});
	});
});
