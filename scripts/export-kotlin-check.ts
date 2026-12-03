import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { lessons } from '../src/curriculum/catalog.ts'

const root = process.argv[2]
if (!root) throw new Error('Cần đường dẫn thư mục xuất ví dụ.')
await mkdir(root, { recursive: true })

function kotlinString(value: string) {
  return JSON.stringify(value).replaceAll('$', '\\$')
}

const cases: string[] = []
for (const lesson of lessons) {
  const samples = [
    ...lesson.examples.filter(example => example.mode === 'kotlin-jvm').map(example => ({
      code: example.code, output: example.output,
    })),
    ...lesson.exercises.filter(exercise => exercise.mode === 'kotlin-jvm').map(exercise => ({
      code: exercise.starter + '\n\n' + exercise.solution, output: exercise.expected,
    })),
  ]
  for (const [index, sample] of samples.entries()) {
    const name = lesson.id.replaceAll('-', '_') + '_' + (index + 1)
    await writeFile(join(root, name + '.kt'), 'package ' + name + '\n\n' + sample.code)
    cases.push('    verify(' + kotlinString(name) + ', ' + kotlinString(sample.output) + ') { ' + name + '.main() }')
  }
}

await writeFile(join(root, 'Verify.kt'), [
  'import java.io.ByteArrayOutputStream',
  'import java.io.PrintStream',
  '',
  'fun verify(name: String, expected: String, run: () -> Unit) {',
  '    val original = System.out',
  '    val bytes = ByteArrayOutputStream()',
  '    val output = PrintStream(bytes, true, Charsets.UTF_8.name())',
  '    try {',
  '        System.setOut(output)',
  '        run()',
  '    } finally {',
  '        System.setOut(original)',
  '        output.close()',
  '    }',
  '    val actual = bytes.toString(Charsets.UTF_8.name()).replace("\\r\\n", "\\n").trimEnd(\'\\n\')',
  '    check(actual == expected) { "$name expected <$expected>, got <$actual>" }',
  '}',
  '',
  'fun main() {',
  ...cases,
  '    println("' + cases.length + ' Kotlin/JVM cases passed.")',
  '}',
].join('\n'))
