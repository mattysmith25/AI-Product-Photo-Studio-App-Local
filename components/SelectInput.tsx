import React from 'react';
import { SelectOption } from '../types';

interface SelectInputProps {
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  options: SelectOption[];
}

const SelectInput: React.FC<SelectInputProps> = ({ label, value, onChange, options }) => {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={label} className="font-medium text-muted">{label}</label>
      <select
        id={label}
        value={value}
        onChange={onChange}
        className="w-full p-2 bg-background/50 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition-shadow duration-200 appearance-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-background">
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default SelectInput;