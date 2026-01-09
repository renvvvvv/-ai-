import { basekit, FieldType, field, FieldComponent, FieldCode } from '@lark-opdev/block-basekit-server-api';
const { t } = field;

// 更新域名白名单，添加第三方API域名
const feishuDm = ['feishu.cn', 'feishucdn.com', 'larksuitecdn.com', 'larksuite.com'];
// 通过addDomainList添加请求接口的域名，不可写多个addDomainList，否则会被覆盖
basekit.addDomainList([...feishuDm, 'yunwu.ai']);

basekit.addField({
  // 定义捷径的i18n语言资源
  i18n: {
    messages: {
      'zh-CN': {
        'prompt': '提示词',
        'inputField': '输入字段',
        'model': '模型选择',
        'result': 'AI输出结果',
      },
      'en-US': {
        'prompt': 'Prompt',
        'inputField': 'Input Field',
        'model': 'Model Selection',
        'result': 'AI Output Result',
      },
      'ja-JP': {
        'prompt': 'プロンプト',
        'inputField': '入力フィールド',
        'model': 'モデル選択',
        'result': 'AI出力結果',
      },
    }
  },
  // 定义捷径的入参
  formItems: [
    {
      key: 'prompt',
      label: t('prompt'),
      component: FieldComponent.Input,
      props: {
        placeholder: '请输入提示词，例如：总结以下内容...',
      },
      validator: {
        required: true,
      }
    },
    {
      key: 'inputField',
      label: t('inputField'),
      component: FieldComponent.FieldSelect,
      props: {
        mode: 'single',
        supportType: [FieldType.Text, FieldType.Number, FieldType.Url],
      },
      validator: {
        required: true,
      }
    },
    {
      key: 'model',
      label: t('model'),
      component: FieldComponent.SingleSelect,
      props: {
        options: [
          { label: 'GPT-3.5 Turbo', value: 'gpt-3.5-turbo' },
          { label: 'GPT-4', value: 'gpt-4' },
          { label: 'GPT-4 Turbo', value: 'gpt-4-turbo' },
          { label: 'deepseek-chat', value: 'deepseek-chat' },
          { label: 'deepseek-math-v2', value: 'deepseek-math-v2' },
          { label: 'deepseek-ocr', value: 'deepseek-ocr' },
          { label: 'deepseek-r1', value: 'deepseek-r1' },
          { label: 'deepseek-r1-0528', value: 'deepseek-r1-0528' },
          { label: 'deepseek-r1-2025-01-20', value: 'deepseek-r1-2025-01-20' },
          { label: 'deepseek-r1-250120', value: 'deepseek-r1-250120' },
          { label: 'deepseek-r1-250528', value: 'deepseek-r1-250528' },
          { label: 'deepseek-r1-distill-llama', value: 'deepseek-r1-distill-llama' },
          { label: 'deepseek-r1-searching', value: 'deepseek-r1-searching' },
          { label: 'deepseek-reasoner', value: 'deepseek-reasoner' },
          { label: 'deepseek-v3', value: 'deepseek-v3' },
          { label: 'deepseek-v3-0324', value: 'deepseek-v3-0324' },
          { label: 'deepseek-v3-1', value: 'deepseek-v3-1' },
          { label: 'deepseek-v3-1-250821', value: 'deepseek-v3-1-250821' },
          { label: 'deepseek-v3-1-think', value: 'deepseek-v3-1-think' },
          { label: 'deepseek-v3-250324', value: 'deepseek-v3-250324' },
          { label: 'deepseek-v3-search', value: 'deepseek-v3-search' },
          { label: 'deepseek-v3-1-thinking', value: 'deepseek-v3-1-thinking' },
        ],
        placeholder: '选择模型',
      },
      validator: {
        required: false,
      }
    },
  ],
  // 定义捷径的返回结果类型
  resultType: {
    type: FieldType.Text, // 返回结果为文本字段
  },
  // formItemParams 为运行时传入的字段参数，对应字段配置里的 formItems （如引用的依赖字段）
  execute: async (formItemParams: any, context) => {
    const { prompt, inputField, model = { value: 'gpt-3.5-turbo' } } = formItemParams;
    
    // 确保model是字符串类型，处理SingleSelect组件返回的对象格式
    const modelValue = typeof model === 'object' && model !== null ? model.value : model;
    
    /** 
     * 为方便查看日志，使用此方法替代console.log
     * 开发者可以直接使用这个工具函数进行日志记录
     */
    function debugLog(arg: any, showContext = false) {
      // @ts-ignore
      if (!showContext) {
        console.log(JSON.stringify({ arg, logID: context.logID }), '\n');
        return;
      }
      console.log(JSON.stringify({
        formItemParams,
        context,
        arg
      }), '\n');
    }

    // 入口第一行日志，展示formItemParams和context，方便调试
    // 每次修改版本时，都需要修改日志版本号，方便定位问题
    debugLog('=====OpenAI Field Shortcut Start=====v1', true);

    /** 
     * 封装好的fetch函数 - 开发者请尽量使用这个封装，而不是直接调用context.fetch
     * 这个封装会自动处理日志记录和错误捕获，简化开发工作
     */
    const fetch: <T = Object>(...arg: Parameters<typeof context.fetch>) => Promise<T | { code: number, error: any, [p: string]: any }> = async (url, init, authId) => {
      try {
        const res = await context.fetch(url, init, authId);
        // 不要直接.json()，因为接口返回的可能不是json格式，会导致解析错误
        const resText = await res.text();

        // 自动记录请求结果日志
        debugLog({
          [`===fetch res： ${url} 接口返回结果`]: {
            url,
            init,
            authId,
            resText: resText.slice(0, 4000), // 截取部分日志避免日志量过大
          }
        });

        return JSON.parse(resText);
      } catch (e) {
        // 自动记录错误日志
        debugLog({
          [`===fetch error： ${url} 接口返回错误`]: {
            url,
            init,
            authId,
            error: e
          }
        });
        return {
          code: -1,
          error: e
        };
      }
    };

    try {
      // 处理输入字段值
      let inputText = '';
      if (Array.isArray(inputField)) {
        // 对于文本字段，inputField是数组格式
        inputText = inputField.map(item => {
          if (typeof item === 'object' && item.type === 'text') {
            return item.text;
          }
          return String(item);
        }).join('');
      } else {
        // 对于其他类型字段，直接转换为字符串
        inputText = String(inputField);
      }

      debugLog({
        '===Input Processing': {
          originalInput: inputField,
          processedText: inputText,
          prompt: prompt,
          model: modelValue
        }
      });

      // 准备通用OpenAPI请求
      const apiUrl = 'https://yunwu.ai/v1/chat/completions';
      
      // 通用OpenAPI请求体格式
      const requestBody = {
        model: modelValue,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant.'
          },
          {
            role: 'user',
            content: `${prompt}\n\n${inputText}`
          }
        ],
        max_tokens: 1000,
        temperature: 0.7
      };

      // 调用第三方API - 通用OpenAPI格式
      // 使用Bearer令牌认证方式
      const apiKey = process.env.YUNWU_API_KEY;
      if (!apiKey) {
        throw new Error('YUNWU_API_KEY environment variable is not set');
      }
      
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 第三方API密钥从环境变量获取
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(requestBody)
      });

      // 处理API响应
      if (res && 'code' in res && res.code === -1) {
        // API调用失败
        debugLog({
          '===API Call Failed': res.error
        });
        
        // 提供更明确的错误信息
        let errorMessage = `API调用失败：${String(res.error)}`;
        if (String(res.error).includes('ECONNRESET')) {
          errorMessage = 'API调用失败：连接被重置。请检查API密钥是否正确配置，以及网络连接是否正常。';
        }
        
        return {
          code: FieldCode.Error,
          data: errorMessage
        };
      }

      // 提取模型输出
      const aiOutput = (res as any).choices?.[0]?.message?.content?.trim() || '';
      
      if (!aiOutput) {
        debugLog({
          '===No AI Output': res
        });
        return {
        code: FieldCode.Error,
        data: '未获取到AI输出结果'
      };
      }

      debugLog({
        '===AI Output Result': aiOutput
      });

      // 返回成功结果
      return {
        code: FieldCode.Success,
        data: aiOutput
      };
    } catch (e) {
      console.log('====error', String(e));
      debugLog({
        '===999 异常错误': String(e)
      });
      /** 返回非 Success 的错误码，将会在单元格上显示报错，请勿返回msg、message之类的字段，它们并不会起作用。
       * 对于未知错误，请直接返回 FieldCode.Error，然后通过查日志来排查错误原因。
       */
      return {
        code: FieldCode.Error,
        data: `处理失败：${String(e)}`
      };
    }
  },
});
export default basekit;