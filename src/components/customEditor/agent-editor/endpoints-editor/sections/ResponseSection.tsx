import React from 'react';
import { Field, Input } from '@grafana/ui';
import { EndpointConfig } from 'types';
import { CommaSeparatedInput } from 'components/customEditor/shared/CommaSeparatedInput';

interface ResponseHandlingSectionProps {
  endpoint: EndpointConfig;
  onChange: (field: keyof EndpointConfig, value: any) => void;
}

export const ResponseHandlingSection: React.FC<ResponseHandlingSectionProps> = ({ endpoint, onChange }) => {
  return (
    <div style={{ marginBottom: '16px' }}>
      <CommaSeparatedInput
        label="Save fields to context"
        value={endpoint.saveToContext || []}
        onChange={(values) => onChange('saveToContext', values)}
        placeholder="thread_id, run_id, user_id"
        description="These fields will be available in subsequent requests"
      />
      <Field
        label="Reply field"
        description="Dot-path to the reply text in the response (e.g., 'text', 'message', 'choices[0].message.content'). If not set, the full response body is used."
      >
        <Input
          value={endpoint.replyField || ''}
          onChange={(e) => onChange('replyField', e.currentTarget.value)}
          placeholder="text, message, content"
        />
      </Field>
      <Field label="File field">
        <Input value={endpoint.fileField || ''} onChange={(e) => onChange('fileField', e.currentTarget.value)} />
      </Field>
      <Field
        label="Interactive field"
        description="Dot-path to an object in the response shaped as { options?, fields?, submitLabel? } — renders choice buttons and/or a small form under this reply."
      >
        <Input
          value={endpoint.interactiveField || ''}
          onChange={(e) => onChange('interactiveField', e.currentTarget.value)}
          placeholder="interactive"
        />
      </Field>
    </div>
  );
};
