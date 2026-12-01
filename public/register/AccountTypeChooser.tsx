import { OptionButton } from '@/components/ui/OptionButton';
import { ACCOUNT_TYPE_OPTIONS } from '@/constants/registration';
import type { AccountType } from '@/types';

export function AccountTypeChooser({ onSelect }: { onSelect: (type: AccountType) => void }) {
  return (
    <>
      {ACCOUNT_TYPE_OPTIONS.map((option) => (
        <OptionButton key={option.type} onClick={() => onSelect(option.type)}>
          <span>
            <b>{option.label}</b>
            <br />
            <small>{option.description}</small>
          </span>
        </OptionButton>
      ))}
    </>
  );
}
