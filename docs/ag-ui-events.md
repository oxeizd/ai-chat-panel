# AG-UI events supported by the Grafana chat panel

The agent endpoint uses `streaming.parseStrategy: "ag-ui"`. The transport is
SSE, and every SSE `data` item must be one JSON AG-UI event. The panel does not
need `protocol`, `textPath`, `questionEventType`, or `questionPayloadPath` in
AG-UI mode.

## Events currently handled

| Event                  | Required shape                           | Panel behavior                                                                                           |
| ---------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `RUN_STARTED`          | Standard AG-UI run event                 | Marks the start of a run and is kept in trace data.                                                      |
| `TEXT_MESSAGE_START`   | `messageId`, optional `role`             | Starts a text message boundary.                                                                          |
| `TEXT_MESSAGE_CONTENT` | `messageId`, `delta`                     | Appends `delta` to the assistant message and renders Markdown.                                           |
| `TEXT_MESSAGE_END`     | `messageId`                              | Closes a text message boundary.                                                                          |
| `RUN_FINISHED`         | Standard success outcome                 | Finishes the run. If `outcome.type` is `interrupt`, the first interrupt becomes an interactive question. |
| `MESSAGES_SNAPSHOT`    | `messages[]`                             | Replaces/synchronizes loaded conversation history.                                                       |
| `ACTIVITY_SNAPSHOT`    | `activityType: "interactive"`, `content` | Converts `content.actions` to options and `content.form` to fields. The form is shown in the composer.   |
| `CUSTOM`               | `chart` object with `type` and `data`    | Converts the chart to a ` ```chart ` Markdown block and renders it with the built-in Chart.js component. |

The following standard events are parsed and preserved in tracing/context
processing, but do not currently create a dedicated UI element:
`STEP_STARTED`, `STEP_FINISHED`, `STATE_SNAPSHOT`, `STATE_DELTA`,
`ACTIVITY_DELTA`, tool-call events, reasoning events, subagent events,
`RAW`, and unknown custom payloads.

## Text example

```text
event: TEXT_MESSAGE_CONTENT
data: {"type":"TEXT_MESSAGE_CONTENT","messageId":"m-1","delta":"Hello"}
```

Send several content events with the same `messageId` to stream one message.
Use `TEXT_MESSAGE_START` and `TEXT_MESSAGE_END` when the response contains
multiple assistant messages.

## Interactive activity

```json
{
  "type": "ACTIVITY_SNAPSHOT",
  "messageId": "activity-1",
  "activityType": "interactive",
  "content": {
    "actions": [{ "label": "Build chart", "value": "build_chart" }],
    "form": [
      {
        "name": "format",
        "label": "Format",
        "type": "select",
        "options": ["csv", "json"],
        "required": true
      }
    ],
    "submitLabel": "Submit"
  }
}
```

The response is sent as the next user turn. For an AG-UI `Interrupt`, the
panel sends a standard `resume[]` entry with `interrupt_id`, `status`, and
`payload`.

## Chart activity

```json
{
  "type": "CUSTOM",
  "chart": {
    "type": "line",
    "title": "Revenue",
    "data": [
      { "x": 0, "y": 12 },
      { "x": 1, "y": 18 }
    ],
    "xAxis": "Month",
    "yAxis": "Value"
  }
}
```

Supported chart types are the types accepted by the existing Chart.js
component, primarily `line` and `bar`. Keep `data` as an array of points or a
Chart.js-compatible dataset configuration.
