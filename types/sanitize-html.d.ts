declare module 'sanitize-html' {
  interface IOptions {
    allowedTags?: string[] | false
    allowedAttributes?: Record<string, string[]> | false
    allowedSchemes?: string[]
    allowProtocolRelative?: boolean
    allowedStyles?: Record<string, Record<string, RegExp[]>>
    transformTags?: Record<
      string,
      (tagName: string, attribs: Record<string, string>) => {
        tagName: string
        attribs: Record<string, string>
      }
    >
  }

  function sanitizeHtml(dirty: string, options?: IOptions): string
  export default sanitizeHtml
}
