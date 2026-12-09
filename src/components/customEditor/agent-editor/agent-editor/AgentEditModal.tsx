import React, { useState, useRef } from 'react';
import { Button, Modal, ComboboxOption, useTheme2 } from '@grafana/ui';
import { AgentConfig } from 'types';
import { EndpointEditorHandle } from '../endpoints-editor/EndpointEditor';
import { EndpointsSection } from './sections/EndpointsSection';
import { AgentCommonSection } from './sections/AgentCommonSection';
import { WorkflowSection } from './sections/WorkflowSection';
import { AgentJsonConfigSection } from './AgentJsonConfigSection';

interface AgentEditModalProps {
  isOpen: boolean;
  agent: AgentConfig | null;
  onDismiss: () => void;
  onSave: (agent: AgentConfig) => void;
  existingAgents: AgentConfig[];
}

const emptyAgent = (): AgentConfig => ({
  name: '',
  url: '',
  default: false,
  endpoints: [],
  workflow: [],
  startupOperation: '',
  history: false,
  historyListOperation: '',
  historyLoadOperation: '',
  historyDeleteOperation: '',
  threadIdContextKey: 'thread_id',
  threadIdParam: '',
  historyListItemFields: { id: 'id', title: 'title', date: 'date', preview: 'preview' },
  historyMessageFields: { role: 'role', text: 'content', id: 'id', timestamp: 'timestamp' },
  suggestions: '',
  suggestionsSource: 'static',
  dynamicSuggestionsContextKey: '',
  suggestionsOperation: '',
});

export const AgentEditModal: React.FC<AgentEditModalProps> = ({ isOpen, agent, onDismiss, onSave, existingAgents }) => {
  const theme = useTheme2();

  const endpointRefs = useRef<Array<EndpointEditorHandle | null>>([]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [jsonMode, setJsonMode] = useState(false);

  const [editedAgent, setEditedAgent] = useState<AgentConfig>(() => (agent ? { ...agent } : emptyAgent()));

  const updateField = (field: keyof AgentConfig, value: any) => {
    setEditedAgent((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (!editedAgent.name.trim()) {
      setValidationError('Agent name is required');
      return;
    }
    if (!editedAgent.url.trim()) {
      setValidationError('Base URL is required');
      return;
    }

    const normalizedName = editedAgent.name.trim().toLowerCase();
    const nameExists = existingAgents.some((a) => a !== agent && a.name.trim().toLowerCase() === normalizedName);
    if (nameExists) {
      setValidationError('An agent with this name already exists');
      return;
    }

    setValidationError(null);

    const operations = editedAgent.endpoints.map((ep) => ep.operation?.trim()).filter(Boolean);
    const uniqueOperations = new Set(operations);
    if (operations.length !== uniqueOperations.size) {
      setValidationError('Operation names must be unique within an agent');
      return;
    }

    const updatedEndpoints = jsonMode
      ? editedAgent.endpoints
      : editedAgent.endpoints.map((ep, idx) => {
          const ref = endpointRefs.current[idx];
          if (ref) {
            const { body, headers } = ref.getCurrentValue();
            return { ...ep, body, headers };
          }
          return ep;
        });

    const agentToSave = {
      ...editedAgent,
      name: editedAgent.name.trim(),
      url: editedAgent.url.trim(),
      endpoints: updatedEndpoints,
    };

    onSave(agentToSave);
    onDismiss();
  };

  const operationOptions: Array<ComboboxOption<string>> = (editedAgent.endpoints || [])
    .map((ep) => ep.operation || '')
    .filter(Boolean)
    .map((value) => ({ label: value, value }));

  return (
    <Modal title={agent ? 'Edit Agent' : 'New Agent'} isOpen={isOpen} onDismiss={onDismiss}>
      <AgentJsonConfigSection
        key={jsonMode ? 'json-mode' : 'form-mode'}
        agent={editedAgent}
        onApply={setEditedAgent}
        enabled={jsonMode}
        onToggle={() => setJsonMode((value) => !value)}
      />

      {!jsonMode && <AgentCommonSection agent={editedAgent} onChange={updateField} />}

      {!jsonMode && (
        <EndpointsSection
          endpoints={editedAgent.endpoints || []}
          onChange={(newEndpoints) => updateField('endpoints', newEndpoints)}
          endpointRefs={endpointRefs}
        />
      )}

      {!jsonMode && (
        <WorkflowSection
          operationOptions={operationOptions}
          startupOperation={editedAgent.startupOperation || ''}
          workflow={editedAgent.workflow || []}
          history={editedAgent.history || false}
          historyListOperation={editedAgent.historyListOperation}
          historyLoadOperation={editedAgent.historyLoadOperation}
          historyDeleteOperation={editedAgent.historyDeleteOperation}
          threadIdContextKey={editedAgent.threadIdContextKey}
          threadIdParam={editedAgent.threadIdParam}
          historyListItemFields={editedAgent.historyListItemFields}
          historyMessageFields={editedAgent.historyMessageFields}
          suggestions={editedAgent.suggestions}
          suggestionsSource={editedAgent.suggestionsSource}
          dynamicSuggestionsContextKey={editedAgent.dynamicSuggestionsContextKey}
          suggestionsOperation={editedAgent.suggestionsOperation}
          onChangeStartup={(value) => updateField('startupOperation', value)}
          onChangeWorkflow={(value) => updateField('workflow', value)}
          onChangeHistory={(checked) => updateField('history', checked)}
          onChangeHistoryList={(value) => updateField('historyListOperation', value)}
          onChangeHistoryLoad={(value) => updateField('historyLoadOperation', value)}
          onChangeHistoryDelete={(value) => updateField('historyDeleteOperation', value)}
          onChangeThreadIdContextKey={(value) => updateField('threadIdContextKey', value)}
          onChangeThreadIdParam={(value) => updateField('threadIdParam', value)}
          onChangeHistoryListItemFields={(value) => updateField('historyListItemFields', value)}
          onChangeHistoryMessageFields={(value) => updateField('historyMessageFields', value)}
          onChangeSuggestions={(value) => updateField('suggestions', value)}
          onChangeSuggestionsSource={(value) => updateField('suggestionsSource', value)}
          onChangeDynamicSuggestionsContextKey={(value) => updateField('dynamicSuggestionsContextKey', value)}
          onChangeSuggestionsOperation={(value) => updateField('suggestionsOperation', value)}
        />
      )}

      {validationError && <div style={{ color: theme.colors.error.main, marginBottom: '12px' }}>{validationError}</div>}

      <Modal.ButtonRow>
        <Button variant="secondary" onClick={onDismiss}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSave}>
          Save
        </Button>
      </Modal.ButtonRow>
    </Modal>
  );
};
