import {z} from 'zod';
import {phone} from './booking.js';
export const messageForm=z.object({
 name:z.string().trim().min(1,'Enter your name.').max(120),
 phone,email:z.union([z.literal(''),z.string().trim().email('Enter a valid email.').max(254)]).optional(),
 subject:z.string().trim().min(1,'Enter a subject.').max(200),
 message:z.string().trim().min(1,'Enter a message.').max(4000)
});
export const feedbackForm=z.object({
 name:z.string().trim().max(120).optional(),
 rating:z.number().int().min(1,'Choose a star rating.').max(5),
 comment:z.string().trim().min(1,'Enter your feedback.').max(4000)
});
export function messagePayload(form){const v=messageForm.parse(form);return {...v,email:v.email||undefined};}
export function feedbackPayload(form){const v=feedbackForm.parse(form);return {...v,name:v.name||undefined};}
