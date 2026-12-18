'use client';
import { useState, useLayoutEffect, useRef } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { links, modes } from './data';
import { Film } from './Film';
import Sections from './Sections';
function Form({ interest }: { interest: string }) {
  const [message, set] = useState(''),
    [busy, wait] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget,
          endpoint = process.env.NEXT_PUBLIC_CAMX_ENDPOINT;
        if (!endpoint)
          return set(
            'Online registration is not configured. Please email hello@aarvath.com.',
          );
        wait(true);
        set('');
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
            signal: AbortSignal.timeout(15000),
          });
          if (!res.ok || !(await res.json()).accepted) throw Error();
          set('Your enquiry was accepted for delivery.');
          form.reset();
        } catch {
          set(
            'Delivery could not be confirmed. Please contact hello@aarvath.com.',
          );
        } finally {
          wait(false);
        }
      }}
    >
      <small>CAMX / In development</small>
      <h3>
        {interest === 'Waitlist' ? 'Join the Waitlist' : 'Partner With Us'}
      </h3>
      {['Full name', 'Email', 'City'].map((x, i) => (
        <label key={x}>
          {x}
          <input
            required
            maxLength={120}
            name={['name', 'email', 'city'][i]}
            type={i === 1 ? 'email' : 'text'}
          />
        </label>
      ))}
      {[
        [
          'Vehicle type',
          'Car',
          'Two-wheeler',
          'Commercial vehicle',
          'Other',
          'None',
        ],
        ['Existing dashcam', 'Yes', 'No'],
        ['Interest category', ...modes],
      ].map(([label, ...choices], i) => (
        <label key={label}>
          {label}
          <select
            required
            name={['vehicle', 'dashcam', 'interest'][i]}
            defaultValue={i === 2 ? interest : ''}
          >
            <option value="" disabled>
              Select
            </option>
            {choices.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      ))}
      <label>
        <input required type="checkbox" name="consent" /> I consent to Aarvath
        using my details to contact me about CAMX.
      </label>
      <button className="cx-primary" disabled={busy}>
        {busy ? 'Sending…' : 'Submit enquiry'}
      </button>
      <p role="status">{message}</p>
      <a href="mailto:hello@aarvath.com">hello@aarvath.com <ArrowUpRight size="1em" aria-hidden="true" /></a>
    </form>
  );
}
export default function Experience() {
  const [menu, show] = useState(false),
    [interest, join] = useState(''),
    [view, change] = useState(''),
    [slider, slide] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  function preset(mode: string) {
    change(mode === 'Reset' && view === 'Reset' ? 'Studio' : mode);
    slide(mode === 'Exploded' ? 1 : 0);
  }
  function open() {
    preset('Studio');
  }
  const active = !!(interest || view);
  useLayoutEffect(() => {
    if (active) {
      const dialog = modal.current!;
      const c = document.querySelector('.cx canvas')!,
        parent = c.parentNode!;
      const viewer = dialog.classList.contains('cx-view');
      if (viewer) dialog.prepend(c);
      dialog.showModal();
      return () => {
        dialog.close();
        if (viewer) parent.prepend(c);
      };
    }
  }, [active]);
  return (
    <>
      <div>
        <header>
          <a className="cx-brand" href="/" aria-label="Back to Aarvath">
            <span />
            Aarvath
          </a>
          <nav className={menu ? 'expanded' : ''} onClick={() => show(false)}>
            {['Overview', 'Technology', 'Hardware', 'Platform', 'FAQ'].map(
              (x) => (
                <a key={x} href={'#' + x.toLowerCase()}>
                  {x}
                </a>
              ),
            )}
          </nav>
          <button
            className="cx-primary"
            onClick={() => {
              show(false);
              join('Waitlist');
            }}
          >
            Join Waitlist <ArrowUpRight size={16} />
          </button>
          <button
            className="cx-menu"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            onClick={() => show(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </header>
        <Film view={view} slider={slider} open={open} />
        <Sections open={open} join={join} />
        <nav className="cx-footer">
          <a href="/">← Aarvath Home</a>
          {links.map((x) => (
            <a key={x} href={'#' + x.toLowerCase()}>
              {x}
            </a>
          ))}
          <a
            href="#policy"
            onClick={() => {
              (document.querySelector('#policy') as HTMLDetailsElement).open =
                true;
            }}
          >
            Privacy Policy
          </a>
          <a href="/aerowave/">AeroWave <ArrowUpRight size="1em" aria-hidden="true" /></a>
        </nav>
      </div>
      <dialog
        ref={modal}
        className={view ? 'cx-view' : ''}
        aria-label={view ? 'Product viewer' : interest}
        onCancel={() => {
          change('');
          join('');
        }}
      >
        <button
          className="cx-close"
          aria-label="Close"
          onClick={() => {
            change('');
            join('');
          }}
        >
          <X />
        </button>
        {interest && <Form interest={interest} />}
        {view && (
          <div className="cx-controls">
            <p className="cx-fallback">
              Studio previews ? 3D unavailable or loading
            </p>
            <small>Drag to orbit · Pinch or scroll to zoom</small>
            <div className="cx-tabs">
              {['Studio', 'Exploded', 'Lens', 'Rear', 'Reset'].map((x) => (
                <button
                  key={x}
                  aria-pressed={view === x}
                  onClick={() => preset(x)}
                >
                  {x}
                </button>
              ))}
            </div>
            <label>
              Assembly　
              <input
                type="range"
                value={slider * 100}
                onChange={(e) => {
                  slide(+e.target.value / 100);
                }}
              />{' '}
              {Math.round(slider * 100)}%
            </label>
          </div>
        )}
      </dialog>
    </>
  );
}
