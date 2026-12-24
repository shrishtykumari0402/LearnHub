import { HubLogo } from './Landing'
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen,
  X,
  ArrowUpRight,
  ChevronRight,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
} from 'lucide-react'
import { safeLink } from './data'
export const Context = createContext(null)
export function useApp() {
  return useContext(Context)
}
export function Brand() {
  return (
    <div className="brand">
      <HubLogo />
      Learn<span>Hub</span>
    </div>
  )
}
export function Panel({ title, action, children }) {
  return (
    <section className="panel">
      {title && (
        <div className="between">
          <h2>{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
export function Empty({ children }) {
  return <p className="empty">{children}</p>
}
export function Badge({ value }) {
  return (
    <span className={'badge ' + value}>
      {value?.toLowerCase().replaceAll('_', ' ')}
    </span>
  )
}
export function Row({ title, sub, icon: Icon, children, to }) {
  const content = (
    <>
      {Icon && (
        <span className="tile">
          <Icon />
        </span>
      )}
      <div className="grow">
        <strong>{title}</strong>
        {sub && <small>{sub}</small>}
      </div>
      {children}
      {to && <ChevronRight size={17} />}
    </>
  )
  return to ? (
    <Link className="row" to={to}>
      {content}
    </Link>
  ) : (
    <div className="row">{content}</div>
  )
}
export function External({ url, children }) {
  const href = safeLink(url)
  if (!href) return null
  return (
    <a className="inline" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={15} />
    </a>
  )
}
export function Stats({ items }) {
  return (
    <div className="stats">
      {items.map(([label, value, Icon]) => (
        <div key={label}>
          <span className="tile">
            <Icon />
          </span>
          <div>
            <b>{value}</b>
            <small>{label}</small>
          </div>
        </div>
      ))}
    </div>
  )
}
export function Form({
  fields,
  initial = {},
  submit,
  button,
  children,
  reveal = false,
}) {
  const formId = React.useId()
  const [shown, setShown] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function send(event) {
    event.preventDefault()
    if (busy) return
    setError('')
    setBusy(true)
    try {
      const values = Object.fromEntries(new FormData(event.currentTarget))
      for (const [name, label, type, attrs = {}] of fields) {
        if (type === 'file') {
          if (!values[name]?.size) delete values[name]
          continue
        }
        if (type !== 'password') values[name] = values[name].trim()
        if (!values[name] && attrs.required !== false)
          throw Error('Enter ' + label.toLowerCase() + '.')
        if (type === 'url' && values[name] && !safeLink(values[name]))
          throw Error('Use a valid http or https link.')
        if ((type === 'number' || type === 'select') && values[name])
          values[name] = Number(values[name])
        if (!values[name]) delete values[name]
      }
      await submit(values)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={send}>
      {fields.map(([name, label, type = 'text', attrs = {}, options]) => {
        const { hint, ...inputAttrs } = attrs
        const props = {
          name,
          defaultValue: initial[name] ?? '',
          required: true,
          ...inputAttrs,
        }
        if (reveal && type === 'password') {
          const id = formId + '-' + name
          return (
            <div key={name}>
              <label className="pwLabel" htmlFor={id}>
                {label}
              </label>
              <span className="pwField">
                <LockKeyhole className="lhInputIcon" aria-hidden="true" />
                <input
                  id={id}
                  aria-describedby={hint ? id + "-hint" : undefined}
                  {...props}
                  type={shown[name] ? 'text' : 'password'}
                />
                <button
                  type="button"
                  className="pwToggle"
                  aria-label={
                    (shown[name] ? 'Hide ' : 'Show ') + label.toLowerCase()
                  }
                  onClick={() => setShown({ ...shown, [name]: !shown[name] })}
                >
                  {shown[name] ? <EyeOff /> : <Eye />}
                </button>
              </span>
              {hint && <small id={id + "-hint"} className="lhPasswordHint">{hint}</small>}
            </div>
          )
        }
        return (
          <label key={name}>
            {label}
            {type === 'textarea' ? (
              <textarea rows="4" {...props} />
            ) : type === 'select' ? (
              <select {...props}>
                <option value="">Select one</option>
                {options.map((o) => (
                  <option value={o.id} key={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            ) : reveal && type === 'email' ? (
              <span className="pwField">
                <Mail className="lhInputIcon" aria-hidden="true" />
                <input type={type} {...props} />
              </span>
            ) : (
              <input type={type} {...props} />
            )}
            {hint && <small className="lhPasswordHint">{hint}</small>}
          </label>
        )
      })}
      {children}
      {error && (
        <div role="alert" className="error">
          {error}
        </div>
      )}
      <button disabled={busy}>
        {busy ? 'Please wait…' : button}
        {reveal && !busy && <ArrowRight size={18} aria-hidden="true" />}
      </button>
    </form>
  )
}
export function Modal({ details, close }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.showModal()
  }, [])
  return (
    <dialog aria-label={details.title} ref={ref} onCancel={close}>
      <div className="between">
        <h2>{details.title}</h2>
        <button aria-label="Close" className="plain" onClick={close}>
          <X />
        </button>
      </div>
      {details.note && <p>{details.note}</p>}
      <Form {...details} />
    </dialog>
  )
}
