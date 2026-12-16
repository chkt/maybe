import * as assert from 'node:assert';
import { describe, it } from 'mocha';
import { createConversionFailure, isConversionFailure } from '../../source/convert/common.js';
import {
	MessageSeverity,
	createCardinalMessage,
	createDataMessage,
	createErrorMessage,
	createTextMessage
} from '../../source/index.js';


/* eslint-disable @typescript-eslint/no-magic-numbers */


describe('createConversionFailure', () => {
	it('should return a ConversionFailure', () => {
		assert.deepStrictEqual(
			createConversionFailure('foo', [ createTextMessage('bar'), createTextMessage('baz') ]),
			{
				data : {
					id : 'foo',
					failures : [ createTextMessage('bar'), createTextMessage('baz') ]
				},
				severity : MessageSeverity.error,
				messages : []
			}
		);
		assert.deepStrictEqual(
			createConversionFailure(
				'foo',
				[ createTextMessage('bar'), createTextMessage('baz') ],
				[ createTextMessage('qux') ]
			),
			{
				data : {
					id : 'foo',
					failures : [ createTextMessage('bar'), createTextMessage('baz') ]
				},
				severity : MessageSeverity.error,
				messages : [ createTextMessage('qux') ]
			}
		);
	});

	it('should return a ConversionFailure<CardinalMessage> for CardinalMessages', () => {
		assert.strictEqual(
			createConversionFailure('foo', [ createCardinalMessage(1), createCardinalMessage(2) ]).data.failures[0].code,
			1
		);
	});

	it('should return a ConversionFailure<TextMessage> for TextMessages', () => {
		assert.strictEqual(
			createConversionFailure('foo', [ createTextMessage('foo'), createTextMessage('bar') ]).data.failures[0].text,
			'foo'
		);
	});

	it('should return a ConversionFailure<ErrorMessage> for ErrorMessages', () => {
		const err0 = new Error('e0');
		const err1 = new Error('e1');

		assert.strictEqual(
			createConversionFailure('foo', [ createErrorMessage(err0), createErrorMessage(err1) ]).data.failures[0].error,
			err0
		);
	});

	it('should return a ConversionFailure<DataMessage> for DataMessages', () => {
		const obj0 = { foo : 'bar' };
		const obj1 = { foo : 'baz' };

		assert.strictEqual(
			createConversionFailure('foo', [ createDataMessage(obj0), createDataMessage(obj1) ]).data.failures[0].data,
			obj0
		);
	});
});

describe('isConversionFailure', () => {
	it('should return true for ConversionFailures', () => {
		assert.strictEqual(isConversionFailure({ severity : MessageSeverity.error, messages : [] }), false);
		assert.strictEqual(isConversionFailure({ code : 1, severity : MessageSeverity.error, messages : [] }), false);
		assert.strictEqual(isConversionFailure({ text : 'foo', severity : MessageSeverity.error, messages : [] }), false);
		assert.strictEqual(isConversionFailure({ error : new Error(), severity : MessageSeverity.error, messages : [] }), false);
		assert.strictEqual(isConversionFailure({ data : { foo : 1 }, severity : MessageSeverity.error, messages : [] }), false);
		assert.strictEqual(isConversionFailure({ data : { id : 'foo' }, severity : MessageSeverity.error, messages : [] }), false);
		assert.strictEqual(isConversionFailure({ data : { failures : [] }, severity : MessageSeverity.error, messages : [] }), false);
		assert.strictEqual(isConversionFailure({ data : { id : 'foo', failures : [] }, severity : MessageSeverity.error, messages : [] }), true);
	});
});
