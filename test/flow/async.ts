import * as assert from 'node:assert';
import { describe, it } from 'mocha';
import {
	and,
	failureIf,
	onFailure,
	onFailureReport,
	onResult,
	onResultReport,
	or,
	resultIf
} from '../../source/flow/async.js';
import { Failure, Result, createFailure, createResult, isFailure, isResult } from '../../source/maybe.js';
import {
	CardinalMessage,
	MessageSeverity,
	createCardinalMessage,
	createTextMessage,
	isCardinalMessage,
	resolveMessageValue
} from '../../source/message.js';


/* eslint-disable @typescript-eslint/no-magic-numbers */


describe('and', () => {
	it('should process a Promise<Result>', async () => {
		const f0 = createFailure('f0');
		const f1 = createFailure('f1');
		const f2 = createFailure('f2');
		const f3 = createFailure('f3');

		const resFn:(value:string) => Promise<Result<string>> =
			async value => Promise.resolve(createResult(
				`${ value }bar`,
				[ f2, f3 ]
			));
		const failFn:(value:string) => Promise<Failure> =
			async value => Promise.resolve(createFailure(
				`${ value }baz`,
				MessageSeverity.fatal,
				[ f2, f3 ]
			));

		assert.deepStrictEqual(
			await and(resFn, createResult('foo', [ f0, f1 ])),
			createResult('foobar', [ f0, f1, f2, f3 ])
		);
		assert.deepStrictEqual(
			await and(failFn, createResult('foo', [ f0, f1 ])),
			createFailure('foobaz', MessageSeverity.fatal, [ f0, f1, f2, f3 ])
		);
		assert.deepStrictEqual(
			await and(resFn, createFailure('bang', MessageSeverity.warn, [ f1, f0 ])),
			createFailure('bang', MessageSeverity.warn, [ f1, f0 ])
		);
		assert.deepStrictEqual(
			await and(failFn, createFailure('bang', MessageSeverity.warn, [ f1, f0 ])),
			createFailure('bang', MessageSeverity.warn, [ f1, f0 ])
		);
	});

	it('should return R for T and R', async () => {
		/*
		 *      T   T/M  M
		 * R    R    -   -
		 * R|F  -    -   -
		 * F    -    -   -
		 */
		const result = await and(
			async _v => createResult('foo'),
			createResult(Math.random())
		);

		assert.strictEqual(result.value.search(/^foo$/), 0);
	});

	it('should return R|F for T and R|F', async () => {
		/*
		 *      T   T|M  M
		 * R    -    -   -
		 * R|F R|F   -   -
		 * F    -    -   -
		 */
		const maybe = await and(
			async v => v >= 0.5 ? createResult('foo') : createTextMessage('bar'),
			createResult(Math.random())
		);

		if (isResult(maybe)) assert.strictEqual(maybe.value.search(/^foo$/), 0);
		else assert.strictEqual(maybe.text.search(/^bar$/), 0);
	});

	it('should return F for T and F', async () => {
		/*
		 *      T   T|M  M
		 * R    -    -   -
		 * R|F  -    -   -
		 * F    F    -   -
		 */
		const failure = await and(
			async _v => createTextMessage('bar'),
			createResult(Math.random())
		);

		assert.strictEqual(failure.text.search('^bar$'), 0);
	});

	it('should return R|M for T|M and R', async () => {
		/*
		 *      T   T|M  M
		 * R    -   R|M  -
		 * R|F  -    -   -
		 * F    -    -   -
		 */
		const maybe = await and(
			async _v => createResult('foo'),
			Math.random() >= 0.5 ? createResult(Math.random()) : createCardinalMessage(0)
		);

		if (isResult(maybe)) assert.strictEqual(maybe.value.search(/^foo$/), 0);
		else assert.strictEqual(maybe.code.toFixed(0), '0');
	});

	it('should return R|M|F for T|M and R|F', async () => {
		/*
		 *      T   T|M  M
		 * R    -    -   -
		 * R|F  -  R|M|F -
		 * F    -    -   -
		 */
		const mayMay = await and(
			async v => v >= 0.5 ? createResult('foo') : createTextMessage('bar'),
			Math.random() >= 0.5 ? createResult(Math.random()) : createCardinalMessage(0)
		);

		if (isResult(mayMay)) assert.strictEqual(mayMay.value.search(/^foo$/), 0);
		else if (isCardinalMessage(mayMay)) assert.strictEqual(mayMay.code.toFixed(0), '0');
		else assert.strictEqual(mayMay.text.search(/^bar$/), 0);
	});

	it('should return M|F for T|M and F', async () => {
		/*
		 *      T   T|M  M
		 * R    -    -   -
		 * R|F  -    -   -
		 * F    -   M|F  -
		 */
		const maybe = await and(
			async _v => createTextMessage('bar'),
			Math.random() >= 0.5 ? createResult(Math.random()) : createCardinalMessage(0)
		);

		if (isCardinalMessage(maybe)) assert.strictEqual(maybe.code.toFixed(0), '0');
		else assert.strictEqual(maybe.text.search(/^bar$/), 0);
	});

	it('should return M for M and (R, R|F, F)', async () => {
		/*
		 *      T   T|M  M
		 * R    -    -   M
		 * R|F  -    -   M
		 * F    -    -   M
		 */
		const result = await and(
			async _v => createResult('foo'),
			createCardinalMessage(0)
		);
		const maybe = await and(
			async (v:number) => v >= 0.5 ? createResult('foo') : createTextMessage('bar'),
			createCardinalMessage(0)
		);
		const failure = await and(
			async (v:number) => v >= 0.5 ? createResult('foo') : createTextMessage('bar'),
			createCardinalMessage(0)
		);

		assert.strictEqual(result.code.toFixed(0), '0');
		assert.strictEqual(maybe.code.toFixed(0), '0');
		assert.strictEqual(failure.code.toFixed(0), '0');
	});
});

describe('or', () => {
	it('should process a Promise<Failure>', async () => {
		const f0 = createFailure('f0');
		const f1 = createFailure('f1');
		const f2 = createFailure('f2');
		const f3 = createFailure('f3');
		const f = createFailure('foo', MessageSeverity.warn, [ f0, f1 ]);

		const resFn:(value:Failure) => Promise<Result<string>> =
			async value => Promise.resolve(createResult(
				`${ String(resolveMessageValue(value)) }bar`,
				[ f2, f3 ]
			));
		const failFn:(value:Failure) => Promise<Failure> =
			async value => Promise.resolve(createFailure(
				`${ String(resolveMessageValue(value)) }baz`,
				MessageSeverity.fatal,
				[ f2, f3 ]
			));

		assert.deepStrictEqual(
			await or(resFn, createResult('foo', [ f0, f1 ])),
			createResult('foo', [ f0, f1 ])
		);
		assert.deepStrictEqual(
			await or(failFn, createResult('foo', [ f0, f1 ])),
			createResult('foo', [ f0, f1 ])
		);
		assert.deepStrictEqual(
			await or(resFn, f),
			createResult('foobar', [ f, f2, f3 ])
		);
		assert.deepStrictEqual(
			await or(failFn, f),
			createFailure('foobaz', MessageSeverity.fatal, [ f, f2, f3 ])
		);
	});

	it('should return T for T or (R, R|F, F)', async () => {
		/*
		 *     T  T|M   M
		 * R   T   -    -
		 * R|F T   -    -
		 * F   T   -    -
		 */
		const result = await or(
			async _v => createResult('foo'),
			createResult(1)
		);
		const maybe = await or(
			async (v:CardinalMessage) => v.code > 1 ? createResult('foo') : createTextMessage('bar'),
			createResult(1)
		);
		const failure = await or(
			async _v => createTextMessage('bar'),
			createResult(1)
		);

		assert.strictEqual(result.value.toFixed(0), '1');
		assert.strictEqual(maybe.value.toFixed(0), '1');
		assert.strictEqual(failure.value.toFixed(0), '1');
	});

	it('should return T|R for T|M or R', async () => {
		/*
		 *     T  T|M   M
		 * R   -  T|R   -
		 * R|F -   -    -
		 * F   -   -    -
		 */
		const result = await or(
			async _v => createResult('foo'),
			Math.random() >= 0.5 ? createResult(1) : createCardinalMessage(0)
		);

		if (typeof result.value === 'string') assert.strictEqual(result.value.search(/^foo$/), 0);
		else assert.strictEqual(result.value.toFixed(0), '1');
	});

	it('should return T|R|F for T|M or R|F', async () => {
		/*
		 *     T  T|M   M
		 * R   -   -    -
		 * R|F - T|R|F  -
		 * F   -   -    -
		 */
		const maybe = await or(
			async v => v.code !== 0 ? createResult('foo') : createTextMessage('bar'),
			Math.random() >= 0.5 ? createResult(1) : createCardinalMessage(Math.random() >= 0.5 ? 0 : 1)
		);

		if (isFailure(maybe)) assert.strictEqual(maybe.text.search(/^bar$/), 0);
		else if (typeof maybe.value === 'string') assert.strictEqual(maybe.value.search(/^foo$/), 0);
		else assert.strictEqual(maybe.value.toFixed(0), '1');
	});

	it('should return T|F for T|M or F', async () => {
		/*
		 *     T  T|M   M
		 * R   -   -    -
		 * R|F -   -    -
		 * F   -  T|F   -
		 */
		const maybe = await or(
			async _v => createTextMessage('bar'),
			Math.random() >= 0.5 ? createResult(1) : createCardinalMessage(0)
		);

		if (isResult(maybe)) assert.strictEqual(maybe.value.toFixed(0), '1');
		else assert.strictEqual(maybe.text.search(/^bar$/), 0);
	});

	it('should return R for M or R', async () => {
		/*
		 *     T  T|M   M
		 * R   -   -    R
		 * R|F -   -    -
		 * F   -   -    -
		 */
		const result = await or(
			async _v => createResult('foo'),
			createCardinalMessage(Math.random() >= 0.5 ? 0 : 1)
		);

		assert.strictEqual(result.value.search(/^foo$/), 0);
	});

	it('should return R|F for M or R|F', async () => {
		/*
		 *     T  T|M   M
		 * R   -   -    -
		 * R|F -   -   R|F
		 * F   -   -    -
		 */
		const maybe = await or(
			async v => v.code !== 0 ? createResult('foo') : createTextMessage('bar'),
			createCardinalMessage(Math.random() >= 0.5 ? 0 : 1)
		);

		if (isResult(maybe)) assert.strictEqual(maybe.value.search(/^foo$/), 0);
		else assert.strictEqual(maybe.text.search(/^bar$/), 0);
	});

	it('should return F for M or F', async () => {
		/*
		 *     T  T|M   M
		 * R   -   -    -
		 * R|F -   -    -
		 * F   -   -    F
		 */
		const failure = await or(
			async _v => createTextMessage('bar'),
			createCardinalMessage(Math.random() >= 0.5 ? 0 : 1)
		);

		assert.strictEqual(failure.text.search(/^bar$/), 0);
	});
});

describe('failureIf', () => {
	it('should create a Failure from a Result', async () => {
		const f0 = createFailure('f0');
		const f1 = createFailure('f1');
		const f2 = createFailure('f2', MessageSeverity.warn, [ f0, f1 ]);
		const r1 = createResult('r1', [ f1, f0 ]);

		const cond = (value:string) : boolean => value === 'r0';
		const create = (value:string) : Failure<string> => createFailure(`f3-${ value }`);

		assert.strictEqual(await failureIf(cond, create, Promise.resolve(f2)), f2);
		assert.deepStrictEqual(await failureIf(cond, create, Promise.resolve(createResult('r0', [ f1, f0 ]))), {
			text : 'f3-r0',
			severity : MessageSeverity.error,
			messages : [ f1, f0 ]
		});
		assert.strictEqual(await failureIf(cond, create, Promise.resolve(r1)), r1);
	});
});

describe('resultIf', () => {
	it('should create a Result from a Failure', async () => {
		const f0 = createFailure('f0');
		const f1 = createFailure('f1');
		const f2 = createFailure('f2', MessageSeverity.warn, [ f0, f1 ]);
		const f3 = createFailure('f3', MessageSeverity.warn, [ f2 ]);
		const r1 = createResult('r1', [ f1, f0 ]);

		const cond = (failure:Failure) : boolean => resolveMessageValue(failure) !== 'f2';
		const create = (failure:Failure) : Result<string> => createResult(`r-${ resolveMessageValue(failure) as string }`);

		assert.strictEqual(await resultIf(cond, create, Promise.resolve(f2)), f2);
		assert.deepStrictEqual(await resultIf(cond, create, Promise.resolve(f3)), {
			value : 'r-f3',
			messages : [ f3 ]
		});
		assert.strictEqual(await resultIf(cond, create, Promise.resolve(r1)), r1);
	});
});

describe('onResult', () => {
	it('should call a function for failures', async () => {
		let called = 0b00;

		async function call(v:number) : Promise<void> {
			// eslint-disable-next-line no-bitwise
			called |= v;
		}

		await onResult(call, createResult(0b01));
		await onResult(call, createCardinalMessage(0b10));

		assert.strictEqual(called, 0b01);
	});
});

describe('onResultReport', () => {
	it('should call a function for failures', async () => {
		const f0 = createFailure('f0');
		const f1 = createFailure('f1');
		const f2 = createFailure('f2', MessageSeverity.warn, [ f1, f0 ]);
		const r2 = createResult('r2', [ f0, f1 ]);
		const f3 = createFailure('f3');
		const f4 = createFailure('f4');
		const f5 = createFailure('f5', MessageSeverity.warn, [ f3, f4 ]);
		const r5 = createResult('r5', [ f4, f3 ]);

		assert.deepStrictEqual(await onResultReport(async () => Promise.resolve(r5), r2), {
			value : 'r2',
			messages : [ f0, f1, f4, f3 ]
		});

		assert.deepStrictEqual(await onResultReport(async () => Promise.resolve(f5), r2), {
			value : 'r2',
			messages : [ f0, f1, f5 ]
		});
		assert.deepStrictEqual(await onResultReport(async () => Promise.resolve(r5), f2), {
			text : 'f2',
			severity : MessageSeverity.warn,
			messages : [ f1, f0 ]
		});
		assert.deepStrictEqual(await onResultReport(async () => Promise.resolve(f5), f2), {
			text : 'f2',
			severity : MessageSeverity.warn,
			messages : [ f1, f0 ]
		});
	});
});

describe('onFailure', () => {
	it('should call a function for failures', async () => {
		let called = 0b00;

		async function call(v: CardinalMessage): Promise<void> {
			// eslint-disable-next-line no-bitwise
			called |= v.code;
		}

		await onFailure(call, createResult(0b01));
		await onFailure(call, createCardinalMessage(0b10));

		assert.strictEqual(called, 0b10);
	});
});

describe('onFailureReport', () => {
	it('should call a function for failures', async () => {
		const f0 = createFailure('f0');
		const f1 = createFailure('f1');
		const f2 = createFailure('f2', MessageSeverity.warn, [ f1, f0 ]);
		const r2 = createResult('r2', [ f0, f1 ]);
		const f3 = createFailure('f3');
		const f4 = createFailure('f4');
		const f5 = createFailure('f5', MessageSeverity.warn, [ f3, f4 ]);
		const r5 = createResult('r5', [ f4, f3 ]);

		assert.deepStrictEqual(await onFailureReport(async () => Promise.resolve(r5), r2), {
			value : 'r2',
			messages : [ f0, f1 ]
		});
		assert.deepStrictEqual(await onFailureReport(async () => Promise.resolve(f5), r2), {
			value : 'r2',
			messages : [ f0, f1 ]
		});
		assert.deepStrictEqual(await onFailureReport(async () => Promise.resolve(r5), f2), {
			text : 'f2',
			severity : MessageSeverity.warn,
			messages : [ f1, f0, f4, f3 ]
		});
		assert.deepStrictEqual(await onFailureReport(async () => Promise.resolve(f5), f2), {
			text : 'f2',
			severity : MessageSeverity.warn,
			messages : [ f1, f0, f5 ]
		});
	});
});
