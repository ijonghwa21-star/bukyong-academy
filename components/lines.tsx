import { Fragment } from 'react';
/** 관리자가 적은 글을 줄바꿈까지 그대로 보여 준다. 글로만 다루므로 HTML 은 실행되지 않는다. 읍·면·동처럼 가운뎃점으로 이은 짧은 말은 줄 끝에서 나뉘지 않게 한다 */
export const Lines = ({ text }: { text: string }) => text.split('\n').map((l, i) => <Fragment key={i}>{i > 0 && <>{' '}<br /></>}{l.split(/(\S*·\S*)/).map((w, j) => j % 2 && w.length < 13 ? <span key={j} className="nw">{w}</span> : w)}</Fragment>);
