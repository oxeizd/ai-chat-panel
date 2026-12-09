import React from 'react';
import { Field, Input, Switch } from '@grafana/ui';
import { EndpointConfig, PollingConfig } from 'types';
import { CommaSeparatedInput } from 'components/customEditor/shared/CommaSeparatedInput';
import { DEFAULT_POLLING } from 'components/conversationEngine/config/defaults';
import { getSectionHeaderStyles } from 'components/customEditor/shared/sectionStyles';

interface PollingSectionProps {
  endpoint: EndpointConfig;
  onChange: (field: keyof EndpointConfig, value: any) => void;
}

function isPollingEnabled(polling: PollingConfig): polling is Extract<PollingConfig, { enabled: true }> {
  return polling !== null && polling.enabled === true;
}

export const PollingSection: React.FC<PollingSectionProps> = ({ endpoint, onChange }) => {
  const polling: PollingConfig = endpoint.polling ?? { enabled: false };
  const enabled = isPollingEnabled(polling);

  const handlePollingChange = (nextEnabled: boolean) => {
    onChange('polling', nextEnabled ? { enabled: true } : { enabled: false });
  };

  const handlePollingFieldChange = (field: keyof Extract<PollingConfig, { enabled: true }>, val: any) => {
    if (!enabled) {
      return;
    }
    onChange('polling', { ...polling, [field]: val });
  };

  const handleRetryStatusCodesChange = (values: string[]) => {
    const codes = values.map((v) => parseInt(v, 10)).filter((n) => !isNaN(n));
    handlePollingFieldChange('retryStatusCodes', codes);
  };

  return (
    <div style={{ marginTop: '16px' }}>
      <div className={getSectionHeaderStyles().wrapper}>
        <div className={getSectionHeaderStyles().title}>⏱ Result polling</div>
        <span
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            handlePollingChange(!enabled);
          }}
        >
          <Switch value={enabled} />
        </span>
      </div>
      {enabled && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '12px' }}>
          <Field label="Interval (ms)">
            <Input
              type="number"
              value={polling.intervalMs ?? DEFAULT_POLLING.intervalMs}
              onChange={(e) => handlePollingFieldChange('intervalMs', parseInt(e.currentTarget.value, 10))}
            />
          </Field>
          <Field label="Max attempts">
            <Input
              type="number"
              value={polling.maxAttempts ?? DEFAULT_POLLING.maxAttempts}
              onChange={(e) => handlePollingFieldChange('maxAttempts', parseInt(e.currentTarget.value, 10))}
            />
          </Field>
          <Field label="Status field">
            <Input
              value={polling.statusField ?? DEFAULT_POLLING.statusField}
              onChange={(e) => handlePollingFieldChange('statusField', e.currentTarget.value)}
            />
          </Field>
          <Field label="Success value">
            <Input
              value={polling.successValue ?? DEFAULT_POLLING.successValue}
              onChange={(e) => handlePollingFieldChange('successValue', e.currentTarget.value)}
            />
          </Field>
          <Field label="Result field">
            <Input
              value={polling.resultField ?? DEFAULT_POLLING.resultField}
              onChange={(e) => handlePollingFieldChange('resultField', e.currentTarget.value)}
            />
          </Field>
          <Field label="Retry HTTP statuses">
            <CommaSeparatedInput
              value={(polling.retryStatusCodes || []).map(String)}
              onChange={handleRetryStatusCodesChange}
              placeholder="202, 404, 409"
            />
          </Field>
        </div>
      )}
    </div>
  );
};
