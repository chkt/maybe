import {
	Failure,
	Maybe,
	Result,
	isFailure,
	isResult
} from '../maybe.js';
import { MessageComposite, mergeMessagesAb, mergeMessagesBa } from '../message.js';


// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
export function and<T, R, M extends Failure>(fn:(value:T) => Promise<Maybe<R>>, maybe:M) : Promise<M>;
export function and<T, R>(fn:(value:T) => Promise<Result<R>>, maybe:Result<T>) : Promise<Result<R>>;
export function and<T, F extends Failure>(fn:(value:T) => Promise<F>, maybe:Result<T>) : Promise<F>;
export function and<T, R, F extends Failure>(fn:(value:T) => Promise<Maybe<R, F>>, maybe:Result<T>) : Promise<Maybe<R, F>>;
export function and<T, R, M extends Failure>(fn:(value:T) => Promise<Result<R>>, maybe:Maybe<T, M>) : Promise<Maybe<R, M>>;
export function and<T, M extends Failure, F extends Failure>(fn:(value:T) => Promise<F>, maybe:Maybe<T, M>) : Promise<M | F>;
export function and<T, R, M extends Failure, F extends Failure>(fn:(value:T) => Promise<Maybe<R, F>>, maybe:Maybe<T, M>) : Promise<Maybe<R, M | F>>;
export async function and<T, R, M extends Failure, F extends Failure>(
	fn:(value:T) => Promise<Maybe<R, F>>,
	maybe:Maybe<T, M>
) : Promise<Maybe<R, M | F>> {
	if (isResult(maybe)) {
		const res = await fn(maybe.value);

		return mergeMessagesBa(res, maybe);
	}
	else return maybe;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
export function or<T, R, M extends Failure>(fn:(value:M) => Promise<Maybe<R>>, maybe:Result<T>) : Promise<Result<T>>;
export function or<M extends Failure, F extends Failure>(fn:(value:M) => Promise<F>, maybe:M) : Promise<F>;
export function or<R, M extends Failure>(fn:(value:M) => Promise<Result<R>>, maybe:M) : Promise<Result<R>>;
export function or<R, M extends Failure, F extends Failure>(fn:(value:M) => Promise<Maybe<R, F>>, maybe:M) : Promise<Maybe<R, F>>;
export function or<T, M extends Failure, F extends Failure>(fn:(value:M) => Promise<F>, maybe:Maybe<T, M>) : Promise<Maybe<T, F>>;
export function or<T, R, M extends Failure>(fn:(value:M) => Promise<Result<R>>, maybe:Maybe<T, M>) : Promise<Result<T | R>>;
export function or<T, R, M extends Failure, F extends Failure>(fn:(value:M) => Promise<Maybe<R, F>>, maybe:Maybe<T, M>) : Promise<Maybe<T | R, F>>;
export async function or<T, R, M extends Failure, F extends Failure>(
	fn:(failure:M) => Promise<Maybe<R, F>>,
	maybe:Maybe<T, M>
) : Promise<Maybe<T | R, F>> {
	if (isFailure(maybe)) {
		const res = await fn(maybe);

		return mergeMessagesBa(res, maybe);
	}
	else return maybe;
}

export async function failureIf<T, M extends Failure, F extends Failure>(
	shouldFail:(value:T) => boolean,
	fail:(value:T) => F,
	maybe:Promise<Maybe<T, M>>
) : Promise<Maybe<T, M | F>> {
	const resolved = await maybe;

	if (isResult(resolved) && shouldFail(resolved.value)) return mergeMessagesBa(fail(resolved.value), resolved);
	else return resolved;
}

export async function resultIf<T, R, M extends Failure>(
	shouldSucceed:(failure:M) => boolean,
	succeed:(failure:M) => Result<R>,
	maybe:Promise<Maybe<T, M>>
) : Promise<Maybe<T | R, M>> {
	const resolved = await maybe;

	if (isFailure(resolved) && shouldSucceed(resolved)) return mergeMessagesBa(succeed(resolved), resolved);
	else return resolved;
}

export async function onResult<T, F extends Failure>(
	fn:(value:T) => Promise<void>,
	maybe:Maybe<T, F>
) : Promise<Maybe<T, F>> {
	if (isResult(maybe)) await fn(maybe.value);

	return maybe;
}

export async function onResultReport<T, F extends Failure>(
	fn:(value:T) => Promise<MessageComposite>,
	maybe:Maybe<T, F>
) : Promise<Maybe<T, F>> {
	if (isResult(maybe)) return mergeMessagesAb(maybe, await fn(maybe.value));
	else return maybe;
}

export async function onFailure<T, F extends Failure>(
	fn:(failure:F) => Promise<void>,
	maybe:Maybe<T, F>
) : Promise<Maybe<T, F>> {
	if (isFailure(maybe)) await fn(maybe);

	return maybe;
}

export async function onFailureReport<T, F extends Failure>(
	fn:(failure:F) => Promise<MessageComposite>,
	maybe:Maybe<T, F>
) : Promise<Maybe<T, F>> {
	if (isFailure(maybe)) return mergeMessagesAb(maybe, await fn(maybe));
	else return maybe;
}
