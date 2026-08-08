import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';

type WhatsappPhoneInputProps = {
  value: string;
  onChange: (e164: string) => void;
  disabled?: boolean;
  id?: string;
  className?: string;
};

/**
 * Country picker (flag + dial code) + local number.
 * Value is always E.164 (e.g. +59160530004). Default country: Bolivia.
 */
export function WhatsappPhoneInput({
  value,
  onChange,
  disabled = false,
  id,
  className,
}: WhatsappPhoneInputProps) {
  return (
    <div className={['whatsapp-phone-input', className].filter(Boolean).join(' ')}>
      <PhoneInput
        defaultCountry="bo"
        value={value}
        onChange={(phone) => onChange(phone)}
        disabled={disabled}
        inputProps={{
          id,
          name: 'whatsapp',
          autoComplete: 'tel',
        }}
        className="w-full"
      />
      <style>{`
        .whatsapp-phone-input .react-international-phone-input-container {
          width: 100%;
        }
        .whatsapp-phone-input .react-international-phone-input {
          width: 100%;
          height: 2.5rem;
          border-radius: 0.25rem;
          border: 1px solid #cbd5e1;
          padding-left: 0.75rem;
          padding-right: 0.75rem;
          font-size: 0.875rem;
        }
        .whatsapp-phone-input .react-international-phone-country-selector-button {
          height: 2.5rem;
          border-radius: 0.25rem 0 0 0.25rem;
          border: 1px solid #cbd5e1;
          border-right: none;
          background: #fff;
          padding-inline: 0.5rem;
        }
        .whatsapp-phone-input .react-international-phone-input:focus {
          outline: 2px solid #0f172a;
          outline-offset: 1px;
        }
      `}</style>
    </div>
  );
}
