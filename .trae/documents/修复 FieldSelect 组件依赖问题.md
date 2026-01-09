## 修复 FieldSelect 组件依赖问题

### 问题分析
错误信息：`Error: denpID is required dependID:inputField,fieldID:fldDkrPpbV`

问题根源：FieldSelect 组件默认使用 'multiple' 模式，但我们没有显式配置 mode 属性，导致系统期望选择多个字段，从而报错缺少 dependID。

### 解决方案
1. 修改 FieldSelect 组件的配置，添加 `mode: 'single'` 属性，明确指定单选模式
2. 确保代码能正确处理不同类型字段的返回值

### 修复步骤
1. 打开 `index.ts` 文件
2. 在 FieldSelect 组件的 props 中添加 `mode: 'single'`
3. 确保 execute 函数能正确处理各种字段类型的返回值

### 预期结果
- 修复后，插件不再报 dependID 错误
- FieldSelect 组件能正确选择单个字段
- 插件能正常调用 OpenAI API 并返回结果