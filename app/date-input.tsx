import type {InputHTMLAttributes} from 'react';

/** Shared native calendar: financial records and the overview use the same picker. */
export default function DateInput(props:Omit<InputHTMLAttributes<HTMLInputElement>,'type'>){
  return <input {...props} className={['shared-date-input',props.className].filter(Boolean).join(' ')} type="date"/>;
}
