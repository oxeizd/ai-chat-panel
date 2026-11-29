import { css } from '@emotion/css';

/** Общие стили для секций редактора endpoint-конфигов. */
export const getSectionStyles = () => ({
  container: css`
    margin-top: 16px;
  `,
  header: css`
    display: flex;
    justify-content: space-between;
    margin-bottom: 12px;
  `,
  fields: css`
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 12px;
  `,
});

/** Стили для заголовка секции (flex row с кнопкой toggle). */
export const getSectionHeaderStyles = () => ({
  wrapper: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  `,
  title: css`
    font-size: 13px;
    font-weight: 500;
    color: var(--text-secondary);
  `,
});
