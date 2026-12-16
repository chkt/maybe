import { DataMessage, Message, MessageSeverity, Messages, isDataMessage } from '../message.js';


interface ConversionFailureData<M extends Message> {
	readonly id : string;
	readonly failures : readonly M[];
}

export type ConversionFailure<M extends Message = Message> = DataMessage<ConversionFailureData<M>>;


export function createConversionFailure<M extends Message>(id:string, failures:readonly M[], messages:Messages = []) : ConversionFailure<M> {
	return {
		data : { id, failures },
		severity : MessageSeverity.error,
		messages
	};
}

export function isConversionFailure(message:Message) : message is ConversionFailure {
	return isDataMessage(message) && 'id' in message.data && 'failures' in message.data;
}
