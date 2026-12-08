import { useEffect } from 'react';

export default function SEO({ title, description, schema }) {
  useEffect(() => {
    if (title) {
      document.title = `${title} | SyncMavens`;
    }
    
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = description || 'SyncMavens — Post a music brief for film, ads, or games, or submit your tracks directly to music supervisors.';
    
    let ldJsonScript = document.getElementById('json-ld-schema');
    if (ldJsonScript) {
      ldJsonScript.remove();
    }
    
    if (schema) {
      ldJsonScript = document.createElement('script');
      ldJsonScript.id = 'json-ld-schema';
      ldJsonScript.type = 'application/ld+json';
      ldJsonScript.text = JSON.stringify(schema);
      document.head.appendChild(ldJsonScript);
    }
    
    return () => {
      if (ldJsonScript) {
        ldJsonScript.remove();
      }
    };
  }, [title, description, schema]);

  return null;
}
