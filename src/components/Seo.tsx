import { useEffect } from 'react';

export function Seo(props: { title: string; description?: string; canonical?: string; ogImage?: string; noindex?: boolean }) {
  useEffect(() => {
    document.title = props.title;
    setMeta('description', props.description ?? '');
    setMeta('og:title', props.title, true);
    setMeta('og:description', props.description ?? '', true);
    if (props.ogImage) setMeta('og:image', props.ogImage, true);
    setMeta('twitter:card', 'summary_large_image');
    setMeta('robots', props.noindex ? 'noindex, nofollow' : 'index,follow');
    if (props.canonical) {
      let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
      link.href = props.canonical;
    }
  }, [props.title, props.description, props.canonical, props.ogImage, props.noindex]);
  return null;
}

function setMeta(name: string, content: string, property = false) {
  const attr = property ? 'property' : 'name';
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, name); document.head.appendChild(el); }
  el.content = content;
}
