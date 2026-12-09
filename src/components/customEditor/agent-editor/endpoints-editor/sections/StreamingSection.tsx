import React from 'react';
import { Field, Input, Combobox, Switch, useStyles2 } from '@grafana/ui';
import { EndpointConfig, StreamingConfig } from 'types';
import {
  DEFAULT_STREAMING,
  DEFAULT_TEXT_PATH,
  DEFAULT_TEXT_EVENT_TYPE,
  DEFAULT_TEXT_DELTA_FIELD,
  DEFAULT_DATA_PREFIX,
} from 'components/conversationEngine/config/defaults';
import { getSectionStyles, getSectionHeaderStyles } from 'components/customEditor/shared/sectionStyles';

interface StreamingSectionProps {
  endpoint: EndpointConfig;
  onChange: (field: keyof EndpointConfig, value: any) => void;
}

const PARSE_STRATEGY_OPTIONS = [
  { label: 'SSE (Server-Sent Events)', value: 'sse' },
  { label: 'JSON Lines (jsonl)', value: 'jsonl' },
  { label: 'AG-UI', value: 'ag-ui' },
];

const EXTRACTION_MODE_OPTIONS = [
  { label: 'JSON path (dot notation)', value: 'jsonpath' },
  { label: 'Event type + field', value: 'eventfield' },
];

function getDefaultConfig(strategy: 'sse' | 'jsonl' | 'ag-ui'): StreamingConfig & { enabled: true } {
  if (strategy === 'sse') {
    return {
      enabled: true,
      parseStrategy: 'sse',
      textPath: DEFAULT_STREAMING.textPath,
    };
  }
  return {
    enabled: true,
    parseStrategy: strategy,
    textPath: DEFAULT_STREAMING.textPath,
  };
}

export const StreamingSection: React.FC<StreamingSectionProps> = ({ endpoint, onChange }) => {
  const styles = useStyles2(getSectionStyles);
  const streaming = endpoint.streaming;
  const enabled = streaming?.enabled === true;
  const config = enabled ? streaming : null;

  const handleToggle = (nextEnabled: boolean) => {
    onChange('streaming', nextEnabled ? getDefaultConfig('sse') : { enabled: false });
  };

  const handleStrategyChange = (strategyValue: string) => {
    onChange('streaming', getDefaultConfig(strategyValue as any));
  };

  const handleFieldChange = <K extends keyof Extract<StreamingConfig, { enabled: true }>>(field: K, value: any) => {
    if (!config) {
      return;
    }
    onChange('streaming', { ...config, [field]: value });
  };

  const extractionMode = config?.textEventType ? 'eventfield' : 'jsonpath';

  const handleExtractionModeChange = (mode: string) => {
    if (!config || (config.parseStrategy !== 'sse' && config.parseStrategy !== 'ag-ui')) {
      return;
    }
    if (mode === 'jsonpath') {
      const { textEventType, textDeltaField, ...rest } = config;
      onChange('streaming', { ...rest, textPath: config.textPath ?? DEFAULT_TEXT_PATH });
    } else {
      const { textPath, ...rest } = config;
      onChange('streaming', {
        ...rest,
        textEventType: config.textEventType ?? DEFAULT_TEXT_EVENT_TYPE,
        textDeltaField: config.textDeltaField ?? DEFAULT_TEXT_DELTA_FIELD,
      });
    }
  };

  const renderSseFields = () => {
    if (!config) {
      return null;
    }
    return (
      <>
        <Field label="Extraction mode">
          <Combobox
            options={EXTRACTION_MODE_OPTIONS}
            value={extractionMode}
            onChange={(opt) => handleExtractionModeChange(opt?.value)}
          />
        </Field>
        {extractionMode === 'jsonpath' ? (
          <Field label="JSON path (dot notation)" description={`e.g., ${DEFAULT_TEXT_PATH}`}>
            <Input
              value={config.textPath ?? DEFAULT_STREAMING.textPath}
              onChange={(e) => handleFieldChange('textPath', e.currentTarget.value)}
            />
          </Field>
        ) : (
          <>
            <Field label="Event type" description={`Type field value to filter (e.g., ${DEFAULT_TEXT_EVENT_TYPE})`}>
              <Input
                value={config.textEventType ?? DEFAULT_TEXT_EVENT_TYPE}
                onChange={(e) => handleFieldChange('textEventType', e.currentTarget.value)}
              />
            </Field>
            <Field
              label="Delta field"
              description={`Field containing the text chunk (e.g., ${DEFAULT_TEXT_DELTA_FIELD})`}
            >
              <Input
                value={config.textDeltaField ?? DEFAULT_TEXT_DELTA_FIELD}
                onChange={(e) => handleFieldChange('textDeltaField', e.currentTarget.value)}
              />
            </Field>
          </>
        )}
        <Field label="Event breaks" description="Output each text event on a new line (markdown line break \n\n)">
          <span
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              handleFieldChange('eventBreaks', config.eventBreaks === false);
            }}
          >
            <Switch value={config.eventBreaks !== false} />
          </span>
        </Field>
        <Field label="Data prefix" description="SSE data prefix (default 'data: ')">
          <Input
            value={config.dataPrefix ?? DEFAULT_DATA_PREFIX}
            placeholder="data: "
            onChange={(e) => handleFieldChange('dataPrefix', e.currentTarget.value || undefined)}
          />
        </Field>
        <Field
          label="Question event type"
          description="Event type that triggers a question (InteractivePayload). Leave empty to disable."
        >
          <Input
            value={config.questionEventType ?? ''}
            placeholder="e.g. QUESTION"
            onChange={(e) => handleFieldChange('questionEventType', e.currentTarget.value || undefined)}
          />
        </Field>
        <Field
          label="Question payload path"
          description="Dot-path to InteractivePayload inside the question event. Empty = use entire event object."
        >
          <Input
            value={config.questionPayloadPath ?? ''}
            placeholder="e.g. question.payload"
            onChange={(e) => handleFieldChange('questionPayloadPath', e.currentTarget.value || undefined)}
          />
        </Field>
      </>
    );
  };

  const renderJsonlFields = () => {
    if (!config) {
      return null;
    }
    return (
      <Field label="JSON path (dot notation)" description={`e.g., ${DEFAULT_TEXT_PATH}`}>
        <Input
          value={config.textPath ?? DEFAULT_STREAMING.textPath}
          onChange={(e) => handleFieldChange('textPath', e.currentTarget.value)}
        />
      </Field>
    );
  };

  const renderStrategyFields = () => {
    if (!config) {
      return null;
    }
    switch (config.parseStrategy) {
      case 'sse':
        return renderSseFields();
      case 'ag-ui':
        return (
          <Field description="AG-UI определяет типы событий, JSON path, data prefix и интерактивные события автоматически.">
            <div>AG-UI использует стандартный SSE transport и официальный формат событий.</div>
          </Field>
        );
      case 'jsonl':
        return renderJsonlFields();
      default:
        return null;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={getSectionHeaderStyles().title}>📡 Streaming</div>
        <span
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            handleToggle(!enabled);
          }}
        >
          <Switch value={enabled} />
        </span>
      </div>
      {enabled && config && (
        <div className={styles.fields}>
          <Field label="Parse strategy">
            <Combobox
              options={PARSE_STRATEGY_OPTIONS}
              value={config.parseStrategy}
              onChange={(opt) => handleStrategyChange(opt?.value ?? 'sse')}
            />
          </Field>
          {renderStrategyFields()}
        </div>
      )}
    </div>
  );
};
