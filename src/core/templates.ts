import type { InstructionScopeKind } from './types.js';

export function getStarterTemplate(scope: InstructionScopeKind, locale: string): string {
  const isZh = locale.toLowerCase().startsWith('zh');
  if (scope === 'workspace') {
    if (isZh) {
      return [
        '# 项目 Agent 指令',
        '',
        '## 技术栈与目录结构',
        '- 说明项目的核心语言、框架、构建与测试命令。',
        '',
        '## 开发与变更规范',
        '- 修改代码后运行必要的类型检查与单元测试。',
        '- 保持变更聚焦，避免修改与当前任务无关的文件。',
        '',
        '## 注意事项',
        '- 记录本项目特有的约定、禁用项或发布前检查清单。',
        '',
      ].join('\n');
    }
    return [
      '# Project Agent Instructions',
      '',
      '## Stack & Commands',
      '- Document the primary language, framework, build, and test commands.',
      '',
      '## Working Agreements',
      '- Run typecheck and relevant unit tests after code changes.',
      '- Keep diffs focused and avoid unrelated refactors.',
      '',
      '## Notes',
      '- Capture repository-specific conventions, pitfalls, or release checklists.',
      '',
    ].join('\n');
  }

  if (isZh) {
    return [
      '# 全局 Agent 指令',
      '',
      '## 沟通与输出风格',
      '- 回答简洁直接，优先给出可执行的结论与代码。',
      '- 需求存在歧义时先确认，不擅自假设。',
      '',
      '## 工程习惯',
      '- 优先复用项目已有架构与原生组件。',
      '- 完成修改后验证构建与测试结果。',
      '',
    ].join('\n');
  }

  return [
    '# Global Agent Instructions',
    '',
    '## Communication & Style',
    '- Keep responses concise, structured, and actionable.',
    '- Clarify ambiguous requirements before making major assumptions.',
    '',
    '## Engineering Habits',
    '- Reuse existing project patterns and native primitives.',
    '- Verify builds and tests after making changes.',
    '',
  ].join('\n');
}
