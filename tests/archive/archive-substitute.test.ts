import { describe, expect, it } from 'vitest';

import { archiveReplacements } from '../../scripts/lib/archive-profile-map.mjs';
import { stringDepth, substituteArchive } from '../../scripts/lib/archive-substitute.mjs';

const archived = {
  full_name: 'Lê Nguyễn Thành Long',
  email: 'us.thanhlong18@gmail.com',
  phone: '+84 918 399 443',
  birthday: '2000-06-18',
  location: 'Ho Chi Minh City',
  links: [{ label: 'GitHub', url: 'https://github.com/long18' }],
};
const tricky = {
  ...archived,
  full_name: `O'Brien "Q" </script> \\ $\{x}`,
  phone: '+1 555 0100',
  birthday: '1999-01-02',
  location: 'Côte d’Ivoire & co',
  links: [{ label: 'GitHub', url: 'https://github.com/someone' }],
};

const run = (text: string, kind: 'html' | 'js' | 'json', profile = tricky) =>
  substituteArchive(text, kind, archiveReplacements(profile)).text;

describe('archive substitution', () => {
  it('escapes HTML text and attributes', () => {
    const html = '<title>Lê Nguyễn Thành Long</title><a href="tel:+84918399443">+84 918 399 443</a><address>Ho Chi Minh City</address>';
    expect(run(html, 'html')).toBe(
      '<title>O&#39;Brien &quot;Q&quot; &lt;/script&gt; \\ ${x}</title><a href="tel:+15550100">+1 555 0100</a><address>Côte d’Ivoire &amp; co</address>',
    );
  });

  it('keeps v3 chunks parseable with the new values inside', () => {
    const chunk =
      'x={email:"us.thanhlong18@gmail.com",phone:"+84 918 399 443",location:"Ho Chi Minh City"},' +
      "n='Lê Nguyễn Thành Long',t=`Lê Nguyễn Thành Long`," +
      'j=JSON.parse("{\\"name\\":\\"Lê Nguyễn Thành Long\\",\\"birthday\\":\\"2000-06-18\\",\\"location\\":\\"Ho Chi Minh City\\"}"),' +
      'b={birthday:"June 18, 2000"},job={location:"Ho Chi Minh City"};';
    const out = run(chunk, 'js');
    const values = new Function(`var x,n,t,j,b,job;${out};return {x,n,t,j,b,job};`)();
    expect(values.x).toEqual({ email: tricky.email, phone: '+1 555 0100', location: tricky.location });
    expect(values.n).toBe(tricky.full_name);
    expect(values.t).toBe(tricky.full_name);
    expect(values.j).toEqual({ name: tricky.full_name, birthday: '1999-01-02', location: tricky.location });
    expect(values.b.birthday).toBe('January 2, 1999');
    expect(values.job.location).toBe('Ho Chi Minh City');
    expect(out).not.toContain('</script>');
  });

  it('finds the minified spelling inside webpack JSON.parse data', () => {
    const chunk = `d=JSON.parse('{"hero":{"greeting":"Hi, I\\'m","name":"L\\xea Nguyễn Th\\xe0nh Long"}}');`;
    const out = run(chunk, 'js');
    const d = new Function(`var d;${out};return d;`)();
    expect(d.hero).toEqual({ greeting: "Hi, I'm", name: tricky.full_name });
  });

  it('escapes the JSON inside an inline Next.js payload script', () => {
    const html = '<script>self.__next_f.push([1,"[\\"$\\",\\"title\\",{\\"children\\":\\"Lê Nguyễn Thành Long\\"}]"])</script><p>Lê Nguyễn Thành Long</p>';
    const out = run(html, 'html');
    const script = out.slice(8, out.indexOf('</script>'));
    let pushed = '';
    new Function('self', script)({ __next_f: { push: ([, text]: [number, string]) => (pushed = text) } });
    expect(JSON.parse(pushed)[2].children).toBe(tricky.full_name);
    expect(out).toContain('<p>O&#39;Brien');
  });

  it('writes JSON for RSC payloads', () => {
    const out = run('0:["$","title","2",{"children":"Lê Nguyễn Thành Long"}]', 'json');
    expect(JSON.parse(out.slice(2))[3].children).toBe(tricky.full_name);
  });

  it('keeps the archived value when a profile field is null or empty', () => {
    const text = '<a href="mailto:us.thanhlong18@gmail.com">+84 918 399 443</a><time datetime="2000-06-18">June 18, 2000</time>';
    const { text: out, count } = substituteArchive(text, 'html', archiveReplacements({ ...tricky, phone: null, birthday: '', email: 'me@example.com' }));
    expect(out).toBe('<a href="mailto:me@example.com">+84 918 399 443</a><time datetime="2000-06-18">June 18, 2000</time>');
    expect(count).toBe(1);
  });

  it('changes nothing when the profile still holds the archived values', () => {
    const text = '<a href="https://github.com/long18">Lê Nguyễn Thành Long</a>';
    expect(substituteArchive(text, 'html', archiveReplacements(archived))).toEqual({ text, count: 0 });
  });

  it('swaps the profile link but not project links under it', () => {
    const html = '<a href="https://github.com/Long18"></a><a href="https://github.com/Long18/FlappyBird"></a>';
    expect(run(html, 'html')).toBe('<a href="https://github.com/someone"></a><a href="https://github.com/Long18/FlappyBird"></a>');
  });

  it('leaves location sentences that are not the profile field', () => {
    expect(run('<span>Ho Chi Minh City, Vietnam</span>', 'html')).toBe('<span>Ho Chi Minh City, Vietnam</span>');
  });

  it('reads the string nesting from the backslashes before the nearest quote', () => {
    expect(stringDepth('a="x', 4)).toBe(1);
    expect(stringDepth('a=\\"x', 5)).toBe(2);
    expect(stringDepth('a=\\\\\\"x', 7)).toBe(3);
    expect(() => stringDepth('a=\\\\"x', 6)).toThrow();
  });
});
