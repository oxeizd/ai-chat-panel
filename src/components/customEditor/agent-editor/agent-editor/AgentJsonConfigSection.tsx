import React, { useState } from 'react';
import { Alert, Button, Field, TextArea } from '@grafana/ui';
import { AgentConfig } from 'types';

interface AgentJsonConfigSectionProps {
  agent: AgentConfig;
  onApply: (agent: AgentConfig) => void;
  enabled: boolean;
  onToggle: () => void;
}

export const AgentJsonConfigSection: React.FC<AgentJsonConfigSectionProps> = ({
  agent,
  onApply,
  enabled,
  onToggle,
}) => {
  const [value, setValue] = useState(() => JSON.stringify(agent, null, 2));
  const [error, setError] = useState<string | null>(null);

  const apply = () => {
    try {
      const parsed = JSON.parse(value);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Config must be a JSON object');
      }
      if (typeof parsed.name !== 'string' || typeof parsed.url !== 'string' || !Array.isArray(parsed.endpoints)) {
        throw new Error('Required fields: name, url, endpoints[]');
      }
      setError(null);
      onApply(parsed as AgentConfig);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Invalid JSON');
    }
  };

  return (
    <div style={{ marginBottom: enabled ? 16 : 8 }}>
      <Button variant="secondary" size="sm" onClick={onToggle} style={{ marginBottom: 8 }}>
        {enabled ? 'Disable JSON mode' : 'Enable JSON mode'}
      </Button>
      {enabled && (
        <>
          <Field label="Agent config JSON" description="Edit the complete agent configuration as JSON.">
            <TextArea
              value={value}
              rows={16}
              onChange={(event) => setValue(event.currentTarget.value)}
              style={{ fontFamily: 'monospace', fontSize: 12 }}
            />
          </Field>
          {error && (
            <Alert severity="error" title="Config error">
              {error}
            </Alert>
          )}
          <Button variant="primary" onClick={apply}>
            Apply
          </Button>
        </>
      )}
    </div>
  );
};
