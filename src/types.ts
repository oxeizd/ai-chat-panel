import { AgentConfig } from 'components/conversationEngine/config/types';

export * from 'components/conversationEngine/config/types';

export interface PanelOptions {
  chatMode?: 'floating' | 'inline' | 'button';
  chatStyles: {
    centerInput?: boolean;
    centerFloatingChat?: boolean;
    fullScale?: boolean;
    buttonText?: string;
    maxWidth?: number;
    inputAreaBackground?: boolean;
  };
  settings: {
    placeholderText?: string;
    openFullscreen?: boolean;
    showWelcomeMessage?: boolean;
    welcomeMessage?: string;
    showSuggestions?: boolean;
    suggestions?: string;
    suggestionsPlacement?: 'always' | 'onFocus';
    suggestionsAppendToAll?: boolean;
  };
  agents: AgentConfig[];
  debug?: boolean;
  testMessageButton?: boolean;
}
