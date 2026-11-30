import {
	Failure,
	Maybe,
	Result,
	isFailure,
	isResult
} from '../maybe.js';
import { MessageComposite, mergeMessagesAb, mergeMessagesBa } from '../message.js';


// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
export function and<T, R, M extends Failure>(fn:(value:T) => Maybe<R>, maybe:M) : M;
export function and<T, R>(fn:(value:T) => Result<R>, maybe:Result<T>) : Result<R>;
export function and<T, F extends Failure>(fn:(value:T) => F, maybe:Result<T>) : F;
export function and<T, R, F extends Failure>(fn:(value:T) => Maybe<R, F>, maybe:Result<T>) : Maybe<R, F>;
export function and<T, R, M extends Failure>(fn:(value:T) => Result<R>, maybe:Maybe<T, M>) : Maybe<R, M>;
export function and<T, M extends Failure, F extends Failure>(fn:(value:T) => F, maybe:Maybe<T, M>) : M | F;
export function and<T, R, M extends Failure, F extends Failure>(fn:(value:T) => Maybe<R, F>, maybe:Maybe<T, M>) : Maybe<R, M | F>;
export function and<T, R, M extends Failure, F extends Failure>(
	fn:(value:T) => Maybe<R, F>,
	maybe:Maybe<T, M>
) : Maybe<R, M | F> {
	if (isResult(maybe)) {
		const res = fn(maybe.value);

		return mergeMessagesBa(res, maybe);
	}
	else return maybe;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
export function or<T, R, M extends Failure>(fn:(value:M) => Maybe<R>, maybe:Result<T>) : Result<T>;
export function or<M extends Failure, F extends Failure>(fn:(value:M) => F, maybe:M) : F;
export function or<R, M extends Failure>(fn:(value:M) => Result<R>, maybe:M) : Result<R>;
export function or<R, M extends Failure, F extends Failure>(fn:(value:M) => Maybe<R, F>, maybe:M) : Maybe<R, F>;
export function or<T, M extends Failure, F extends Failure>(fn:(value:M) => F, maybe:Maybe<T, M>) : Maybe<T, F>;
export function or<T, R, M extends Failure>(fn:(value:M) => Result<R>, maybe:Maybe<T, M>) : Result<T | R>;
export function or<T, R, M extends Failure, F extends Failure>(fn:(value:M) => Maybe<R, F>, maybe:Maybe<T, M>) : Maybe<T | R, F>;
export function or<T, R, M extends Failure, F extends Failure>(
	fn:(value:M) => Maybe<R, F>,
	maybe:Maybe<T, M>
) : Maybe<T | R, F> {
	if (isFailure(maybe)) {
		const res = fn(maybe);

		return mergeMessagesBa(res, maybe);
	}
	else return maybe;
}

export function failureIf<T, M extends Failure, F extends Failure>(
	shouldFail:(value:T) => boolean,
	fail:(value:T) => F,
	maybe:Maybe<T, M>
) : Maybe<T, M | F> {
	if (isResult(maybe) && shouldFail(maybe.value)) return mergeMessagesBa(fail(maybe.value), maybe);
	else return maybe;
}

export function resultIf<T, R, M extends Failure>(
	shouldSucceed:(failure:M) => boolean,
	succeed:(failure:M) => Result<R>,
	maybe:Maybe<T, M>
) : Maybe<T | R, M> {
	if (isFailure(maybe) && shouldSucceed(maybe)) return mergeMessagesBa(succeed(maybe), maybe);
	else return maybe;
}

export function onResult<T, F extends Failure>(
	fn:(value:T) => void,
	maybe:Maybe<T, F>
) : Maybe<T, F> {
	if (isResult(maybe)) fn(maybe.value);

	return maybe;
}

export function onResultReport<T, F extends Failure>(
	fn:(value:T) => MessageComposite,
	maybe:Maybe<T, F>
) : Maybe<T, F> {
	if (isResult(maybe)) return mergeMessagesAb(maybe, fn(maybe.value));
	else return maybe;
}

export function onFailure<T, F extends Failure>(
	fn:(failure:F) => void,
	maybe:Maybe<T, F>
) : Maybe<T, F> {
	if (isFailure(maybe)) fn(maybe);

	return maybe;
}

export function onFailureReport<T, F extends Failure>(
	fn:(failure:F) => MessageComposite,
	maybe:Maybe<T, F>
) : Maybe<T, F> {
	if (isFailure(maybe)) return mergeMessagesAb(maybe, fn(maybe));
	else return maybe;
}
