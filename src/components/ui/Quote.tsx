import styles from './Quote.module.css'

export function PullQuote({ children, caption }: { children: string; caption?: string }) {
  return (
    <figure className={styles.figure}>
      <blockquote className={styles.quote}>
        <p style={{ margin: 0 }}>{`„${children}“`}</p>
      </blockquote>
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </figure>
  )
}
