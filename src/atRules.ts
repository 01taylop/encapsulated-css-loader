interface ExtractedAtRules {
  atRules: string
  remainder: string
}

const TOP_LEVEL_AT_RULE_PATTERN = /^@(?:charset|forward|use)\b[^;]*;[ \t]*\n?/gm // Only valid at the top level of a stylesheet

const extractTopLevelAtRules = (source: string): ExtractedAtRules => {
  const atRules: string[] = []
  const remainder = source.replace(TOP_LEVEL_AT_RULE_PATTERN, (match) => {
    atRules.push(match.trimEnd())
    return ''
  })

  return {
    atRules: atRules.join('\n'),
    remainder,
  }
}

export {
  extractTopLevelAtRules,
}
