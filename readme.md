[![Tests](https://github.com/chkt/maybe/workflows/tests/badge.svg)](https://github.com/chkt/maybe/actions)
[![Version](https://img.shields.io/npm/v/@chkt/maybe)](https://www.npmjs.com/package/@chkt/maybe)
![Node](https://img.shields.io/node/v/@chkt/maybe)
![Dependencies](https://img.shields.io/librariesio/release/npm/@chkt/maybe)
![Licence](https://img.shields.io/npm/l/@chkt/maybe)
![Language](https://img.shields.io/github/languages/top/chkt/maybe)
![Size](https://img.shields.io/bundlephobia/min/@chkt/maybe)

# maybe

Minimalistic application flow handling

## Install

```sh
npm install @chkt/maybe
```

## compose
[`./source/compose.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/compose.ts#L1)
### Functions
```ts
function apply<T, R0, R1>(b:process<T, R0, R1>, a:transform<T, R0>) : transform<T, R1>;
```
## convert
[`./source/convert/index.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/convert/index.ts#L1)
### References
```ts
export {
  all as allAsync,
  any as anyAsync,
  may as mayAsync,
  resolve
} from "./async.js"
export { isConversionFailure } from "./common.js"
export {
  all,
  any,
  blank,
  may
} from "./sync.js"
```
## convert/async
[`./source/convert/async.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/convert/async.ts#L1)
### Functions
```ts
function all<T extends unknown[]>(maybes:{ readonly [P in string | number | symbol] : Promise<Result<T[P]>> }) : Promise<Result<T>>;
function all<T extends unknown[]>(maybes:{ readonly [P in string | number | symbol] : Promise<Failure> }) : Promise<ConversionFailure>;
function all<T extends unknown[]>(maybes:{ readonly [P in string | number | symbol] : Promise<Maybe<T[P]>> }) : Promise<Maybe<T, ConversionFailure>>;
function any<T extends unknown[]>(maybes:{ readonly [P in string | number | symbol] : Promise<Result<T[P]>> }) : Promise<Result<T[number]>>;
function any<T extends unknown[]>(maybes:{ readonly [P in string | number | symbol] : Promise<Failure> }) : Promise<ConversionFailure>;
function any<T extends unknown[]>(maybes:{ readonly [P in string | number | symbol] : Promise<Maybe<T[P]>> }) : Promise<Maybe<T[number], ConversionFailure>>;
function may<T, R>(fn:(v:T) => Promise<Maybe<R>>, value:T) : Promise<Maybe<R>>;
function resolve<T, R>(fn:(v:T) => Maybe<Promise<R>>, value:T) : Promise<Maybe<R>>;
```
## convert/common
[`./source/convert/common.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/convert/common.ts#L1)
### Type Aliases
```ts
type ConversionFailure<M extends Message = Message> = DataMessage<ConversionFailureData<M>>;
```
### Functions
```ts
function createConversionFailure<M extends Message>(id:string, failures:readonly M[], messages:Messages = []) : ConversionFailure<M>;
function isConversionFailure(message:Message) : message is ConversionFailure<Message>;
```
## convert/sync
[`./source/convert/sync.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/convert/sync.ts#L1)
### Functions
```ts
function all<T extends unknown[]>(maybes:{ readonly [P in string | number | symbol] : Result<T[P]> }) : Result<T>;
function all<T extends unknown[], M extends Failure>(maybes:{ readonly [P in string | number | symbol] : Failure<M> }) : ConversionFailure<M>;
function all<T extends unknown[], M extends Failure>(maybes:{ readonly [P in string | number | symbol] : Maybe<T[P], M> }) : Maybe<T, ConversionFailure<M>>;
function any<T extends unknown[]>(maybes:{ readonly [P in string | number | symbol] : Result<T[P]> }) : Result<T[number]>;
function any<T extends unknown[]>(maybes:{ readonly [P in string | number | symbol] : Failure<T[P]> }) : ConversionFailure;
function any<T extends unknown[]>(maybes:{ readonly [P in string | number | symbol] : Maybe<T[P]> }) : Maybe<T[number], ConversionFailure>;
function blank<T>(maybe:Result<T>) : Result<void>;
function blank<M extends Failure>(maybe:M) : M;
function blank<T, M extends Failure>(maybe:Maybe<T, M>) : Maybe<void, M>;
function may<T, R>(fn:(v:T) => Maybe<R>, value:T) : Maybe<R>;
```
## flow
[`./source/flow/index.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/flow/index.ts#L1)
### References
```ts
export {
  and as andAsync,
  failureIf as failureIfAsync,
  onFailure as onFailureAsync,
  onFailureReport as onFailureReportAsync,
  onResult as onResultAsync,
  onResultReport as onResultReportAsync,
  or as orAsync,
  resultIf as resultIfAsync
} from "./async.js"
export {
  and,
  failureIf,
  onFailure,
  onFailureReport,
  onResult,
  onResultReport,
  or,
  resultIf
} from "./sync.js"
```
## flow/async
[`./source/flow/async.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/flow/async.ts#L1)
### Functions
```ts
function and<T, R, M extends Failure>(fn:(value:T) => Promise<Maybe<R>>, maybe:M) : Promise<M>;
function and<T, R>(fn:(value:T) => Promise<Result<R>>, maybe:Result<T>) : Promise<Result<R>>;
function and<T, F extends Failure>(fn:(value:T) => Promise<F>, maybe:Result<T>) : Promise<F>;
function and<T, R, F extends Failure>(fn:(value:T) => Promise<Maybe<R, F>>, maybe:Result<T>) : Promise<Maybe<R, F>>;
function and<T, R, M extends Failure>(fn:(value:T) => Promise<Result<R>>, maybe:Maybe<T, M>) : Promise<Maybe<R, M>>;
function and<T, M extends Failure, F extends Failure>(fn:(value:T) => Promise<F>, maybe:Maybe<T, M>) : Promise<M | F>;
function and<T, R, M extends Failure, F extends Failure>(fn:(value:T) => Promise<Maybe<R, F>>, maybe:Maybe<T, M>) : Promise<Maybe<R, M | F>>;
function failureIf<T, M extends Failure, F extends Failure>(shouldFail:(value:T) => boolean, fail:(value:T) => F, maybe:Promise<Maybe<T, M>>) : Promise<Maybe<T, M | F>>;
function onFailure<T, F extends Failure>(fn:(failure:F) => Promise<void>, maybe:Maybe<T, F>) : Promise<Maybe<T, F>>;
function onFailureReport<T, F extends Failure>(fn:(failure:F) => Promise<MessageComposite>, maybe:Maybe<T, F>) : Promise<Maybe<T, F>>;
function onResult<T, F extends Failure>(fn:(value:T) => Promise<void>, maybe:Maybe<T, F>) : Promise<Maybe<T, F>>;
function onResultReport<T, F extends Failure>(fn:(value:T) => Promise<MessageComposite>, maybe:Maybe<T, F>) : Promise<Maybe<T, F>>;
function or<T, R, M extends Failure>(fn:(value:M) => Promise<Maybe<R>>, maybe:Result<T>) : Promise<Result<T>>;
function or<M extends Failure, F extends Failure>(fn:(value:M) => Promise<F>, maybe:M) : Promise<F>;
function or<R, M extends Failure>(fn:(value:M) => Promise<Result<R>>, maybe:M) : Promise<Result<R>>;
function or<R, M extends Failure, F extends Failure>(fn:(value:M) => Promise<Maybe<R, F>>, maybe:M) : Promise<Maybe<R, F>>;
function or<T, M extends Failure, F extends Failure>(fn:(value:M) => Promise<F>, maybe:Maybe<T, M>) : Promise<Maybe<T, F>>;
function or<T, R, M extends Failure>(fn:(value:M) => Promise<Result<R>>, maybe:Maybe<T, M>) : Promise<Result<T | R>>;
function or<T, R, M extends Failure, F extends Failure>(fn:(value:M) => Promise<Maybe<R, F>>, maybe:Maybe<T, M>) : Promise<Maybe<T | R, F>>;
function resultIf<T, R, M extends Failure>(shouldSucceed:(failure:M) => boolean, succeed:(failure:M) => Result<R>, maybe:Promise<Maybe<T, M>>) : Promise<Maybe<T | R, M>>;
```
## flow/sync
[`./source/flow/sync.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/flow/sync.ts#L1)
### Functions
```ts
function and<T, R, M extends Failure>(fn:(value:T) => Maybe<R>, maybe:M) : M;
function and<T, R>(fn:(value:T) => Result<R>, maybe:Result<T>) : Result<R>;
function and<T, F extends Failure>(fn:(value:T) => F, maybe:Result<T>) : F;
function and<T, R, F extends Failure>(fn:(value:T) => Maybe<R, F>, maybe:Result<T>) : Maybe<R, F>;
function and<T, R, M extends Failure>(fn:(value:T) => Result<R>, maybe:Maybe<T, M>) : Maybe<R, M>;
function and<T, M extends Failure, F extends Failure>(fn:(value:T) => F, maybe:Maybe<T, M>) : M | F;
function and<T, R, M extends Failure, F extends Failure>(fn:(value:T) => Maybe<R, F>, maybe:Maybe<T, M>) : Maybe<R, M | F>;
function failureIf<T, M extends Failure, F extends Failure>(shouldFail:(value:T) => boolean, fail:(value:T) => F, maybe:Maybe<T, M>) : Maybe<T, M | F>;
function onFailure<T, F extends Failure>(fn:(failure:F) => void, maybe:Maybe<T, F>) : Maybe<T, F>;
function onFailureReport<T, F extends Failure>(fn:(failure:F) => MessageComposite, maybe:Maybe<T, F>) : Maybe<T, F>;
function onResult<T, F extends Failure>(fn:(value:T) => void, maybe:Maybe<T, F>) : Maybe<T, F>;
function onResultReport<T, F extends Failure>(fn:(value:T) => MessageComposite, maybe:Maybe<T, F>) : Maybe<T, F>;
function or<T, R, M extends Failure>(fn:(value:M) => Maybe<R>, maybe:Result<T>) : Result<T>;
function or<M extends Failure, F extends Failure>(fn:(value:M) => F, maybe:M) : F;
function or<R, M extends Failure>(fn:(value:M) => Result<R>, maybe:M) : Result<R>;
function or<R, M extends Failure, F extends Failure>(fn:(value:M) => Maybe<R, F>, maybe:M) : Maybe<R, F>;
function or<T, M extends Failure, F extends Failure>(fn:(value:M) => F, maybe:Maybe<T, M>) : Maybe<T, F>;
function or<T, R, M extends Failure>(fn:(value:M) => Result<R>, maybe:Maybe<T, M>) : Result<T | R>;
function or<T, R, M extends Failure, F extends Failure>(fn:(value:M) => Maybe<R, F>, maybe:Maybe<T, M>) : Maybe<T | R, F>;
function resultIf<T, R, M extends Failure>(shouldSucceed:(failure:M) => boolean, succeed:(failure:M) => Result<R>, maybe:Maybe<T, M>) : Maybe<T | R, M>;
```
## index
[`./source/index.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/index.ts#L1)
### References
```ts
export { apply } from "./compose.js"
export {
  all as allAsync,
  any as anyAsync,
  may as mayAsync,
  resolve
} from "./convert/async.js"
export { isConversionFailure } from "./convert/common.js"
export {
  all,
  any,
  blank,
  may
} from "./convert/sync.js"
export {
  and as andAsync,
  failureIf as failureIfAsync,
  onFailure as onFailureAsync,
  onFailureReport as onFailureReportAsync,
  onResult as onResultAsync,
  onResultReport as onResultReportAsync,
  or as orAsync,
  resultIf as resultIfAsync
} from "./flow/async.js"
export {
  and,
  failureIf,
  onFailure,
  onFailureReport,
  onResult,
  onResultReport,
  or,
  resultIf
} from "./flow/sync.js"
export {
  createFailure,
  createResult,
  Failure,
  isFailure,
  isResult,
  Maybe,
  Result
} from "./maybe.js"
export {
  CardinalMessage,
  containsMessage,
  createCardinalMessage,
  createDataMessage,
  createErrorMessage,
  createMessage,
  createTextMessage,
  DataMessage,
  ErrorMessage,
  flattenMessage,
  flattenMessages,
  isCardinalMessage,
  isDataMessage,
  isErrorMessage,
  isMessage,
  isNullValue,
  isTextMessage,
  mergeCompositeAb,
  mergeCompositeBa,
  mergeMessagesAb,
  mergeMessagesBa,
  Message,
  Messages,
  MessageSeverity,
  resolveMessageValue,
  TextMessage
} from "./message.js"
export { failureFrom as failureAsync, maybeFrom as maybeAsync, resultFrom as resultAsync } from "./native/async.js"
export { filterAll } from "./native/common.js"
export { failureFrom, maybeFrom, resultFrom } from "./native/sync.js"
```
## maybe
[`./source/maybe.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/maybe.ts#L1)
### Interfaces
```ts
interface Result<T> extends MessageComposite {
  readonly value : T;
}
```
### Type Aliases
```ts
type Failure<T = unknown> = Message<T>;
type Maybe<T, F extends Failure = Failure> = Result<T> | F;
```
### Functions
```ts
function createFailure<T extends number>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : CardinalMessage<T>;
function createFailure<T extends string>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : TextMessage<T>;
function createFailure<T extends Error>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : ErrorMessage<T>;
function createFailure<T extends NotData>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : DataMessage<DataValue<T>>;
function createFailure<T extends object>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : DataMessage<T>;
function createFailure<T>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : DataMessage<DataValue<T>>;
function createFailure<T>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : Message<T>;
function createResult<T>(value:T, messages:Messages = []) : Result<T>;
function isFailure<T, F extends Failure<unknown>>(maybe:Maybe<T, F>) : maybe is F;
function isResult<T, F extends Failure<unknown>>(maybe:Maybe<T, F>) : maybe is Result<T>;
```
## message
[`./source/message.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/message.ts#L1)
### Enumerations
```ts
const enum MessageSeverity {
  debug = 6,
  error = 1,
  fatal = 0,
  info = 4,
  notice = 3,
  verbose = 5,
  warn = 2
}
```
### Interfaces
```ts
interface CardinalMessage<T extends number = number> extends NullMessage {
  readonly code : T;
}
interface DataMessage<T extends object> extends NullMessage {
  readonly data : DataRecord<T>;
}
interface ErrorMessage<T extends Error = Error> extends NullMessage {
  readonly error : T;
}
interface MessageComposite {
  readonly messages : Messages;
}
interface NullMessage extends MessageComposite {
  readonly severity : MessageSeverity;
}
interface TextMessage<T extends string = string> extends NullMessage {
  readonly text : T;
}
```
### Type Aliases
```ts
type Message<T = unknown> = NullMessage | CardinalMessage<T & number> | TextMessage<T & string> | ErrorMessage<T & Error> | DataMessage<T & object> | DataMessage<DataValue<T>>;
type Messages<T = unknown> = readonly Message<T>[];
```
### Functions
```ts
function containsMessage(parent:MessageComposite, message:Message) : boolean;
function createCardinalMessage<T extends number>(code:T, severity:MessageSeverity = MessageSeverity.error, messages:Messages = []) : CardinalMessage<T>;
function createDataMessage<T extends NotData>(data:T, severity?:MessageSeverity, messages?:Messages<unknown>) : DataMessage<DataValue<T>>;
function createDataMessage<T extends object>(data:T, severity?:MessageSeverity, messages?:Messages<unknown>) : DataMessage<T>;
function createDataMessage<T>(data:T, severity?:MessageSeverity, messages?:Messages<unknown>) : DataMessage<DataValue<T>>;
function createErrorMessage<T extends Error>(error:T, severity:MessageSeverity = MessageSeverity.error, messages:Messages = []) : ErrorMessage<T>;
function createMessage<T extends number>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : CardinalMessage<T>;
function createMessage<T extends string>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : TextMessage<T>;
function createMessage<T extends Error>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : ErrorMessage<T>;
function createMessage<T extends NotData>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : DataMessage<DataValue<T>>;
function createMessage<T extends object>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : DataMessage<T>;
function createMessage<T>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : DataMessage<DataValue<T>>;
function createMessage<T>(value:T, severity?:MessageSeverity, messages?:Messages<unknown>) : Message<T>;
function createTextMessage<T extends string>(text:T, severity:MessageSeverity = MessageSeverity.error, messages:Messages = []) : TextMessage<T>;
function flattenMessage(message:Message) : Messages;
function flattenMessages(messages:Messages) : Messages;
function isCardinalMessage<T>(message:Message<T>) : message is CardinalMessage<T & number>;
function isDataMessage<T>(message:Message<T>) : message is DataMessage<T & object> | DataMessage<DataValue<T>>;
function isErrorMessage<T>(message:Message<T>) : message is ErrorMessage<T & Error>;
function isMessage(composite:MessageComposite) : composite is NullMessage;
function isNullValue(value:unknown) : value is typeof NULL_VALUE;
function isTextMessage<T>(message:Message<T>) : message is TextMessage<T & string>;
function mergeCompositeAb<T extends MessageComposite>(a:T, b:MessageComposite) : T;
function mergeCompositeBa<T extends MessageComposite>(a:T, b:MessageComposite) : T;
function mergeMessagesAb<T extends MessageComposite>(a:T, b:MessageComposite) : T;
function mergeMessagesBa<T extends MessageComposite>(a:T, b:MessageComposite) : T;
function resolveMessageValue<T>(message:Message<T>) : typeof NULL_VALUE | T | DataValue<T>;
```
## native
[`./source/native/index.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/native/index.ts#L1)
### References
```ts
export { failureFrom as failureAsync, maybeFrom as maybeAsync, resultFrom as resultAsync } from "./async.js"
export { filterAll } from "./common.js"
export { failureFrom, maybeFrom, resultFrom } from "./sync.js"
```
## native/async
[`./source/native/async.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/native/async.ts#L1)
### Functions
```ts
function failureFrom<T, R>(fn:(v:T) => Promise<R>, value?:T) : Promise<Failure<R>>;
function maybeFrom<T, R, F extends Failure>(fn:(v:T) => Promise<R>, isResult:filter<R> = filterAll, value?:T) : Promise<Maybe<R, F | Failure<R>>>;
function resultFrom<T, R>(fn:(v:T) => Promise<R>, value?:T) : Promise<Maybe<R>>;
```
## native/common
[`./source/native/common.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/native/common.ts#L1)
### Type Aliases
```ts
type filter<T> = (value:T) => boolean;
```
### Functions
```ts
function filterAll() : boolean;
```
## native/sync
[`./source/native/sync.ts`](https://github.com/chkt/maybe/blob/19ee69d4061c7c9e170a6295143e2a4feafe085f/source/native/sync.ts#L1)
### Functions
```ts
function failureFrom<T, R>(fn:(v:T) => R, value?:T) : Failure<R>;
function maybeFrom<T, R>(fn:(v:T) => R, isResult:filter<R> = filterAll, value?:T) : Maybe<R, Failure<R>>;
function resultFrom<T, R>(fn:(v:T) => R, value?:T) : Result<R>;
```
