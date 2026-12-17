import { shareItems } from '@/lib/share-catalog';

const related: Record<string, { slug: string; label: string }[]> = {
  'article-17': [{ slug: 'modalh100', label: '查看脚本、命令与费用实测' }],
  'article-24': [{ slug: 'macvirtual', label: '下载 VirtualBuddy 与 macOS 镜像链接' }],
  'article-26': [{ slug: 'azure-free', label: '下载图文教程，查看完整操作步骤' }],
  'article-34': [
    { slug: 'openauth', label: '查看 Cloudflare 账号系统教程及部署包' },
    { slug: 'email-code-login', label: '查看云主机邮箱验证码登录部署教程' },
  ],
  'article-57': [{ slug: 'multi-assistant', label: '查看 Mac 微信助手使用说明' }],
};

export const mergedShareSlugs = new Set(Object.values(related).flat().map(item => item.slug));

export function getArticleResources(slug: string) {
  return (related[slug] || []).flatMap(item => {
    const resource = shareItems.find(share => share.slug === item.slug);
    return resource ? [{ ...resource, label: item.label }] : [];
  });
}
