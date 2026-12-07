# Evidence envelope

The envelope is the one JSON shape every sealed record has. Whatever a step produces, the control plane checks it, wraps it in this envelope, signs it and appends it to the evidence trail. Use the fields, the canonical JSON rules and the digest, link and signature computations here to write a reader, a verifier or a tool that checks a trail. To verify a run with the CLI, follow [Verify a run](/guide/how-to/verify-a-run).

On this page an artifact is one sealed record, and the log or the chain is the evidence trail. A verifier that follows the rules on this page can check any trail, whoever produced it. For what an implementation must do, see [Conformance and part contracts](/reference/conformance).

The hand-written values on this page are illustrative. The chain test vector is in [Worked example](#worked-example-recompute-a-digest-and-a-link).

## Download

Download the JSON Schema (draft 2020-12): [evidence-envelope-v1.json](/schemas/evidence-envelope-v1.json). It is also in [Envelope JSON Schema](#envelope-json-schema).

## Fields

A runner hands in a draft that holds only `kind`, `id` and `body`. Code adds every other field when it seals the artifact.

| Field | Type | Required | Set by | In the digest | Constraints |
|---|---|---|---|---|---|
| `format` | string | yes | seal | yes | Always `evidence/envelope@1`. |
| `kind` | string | yes | draft | yes | A reference, `<origin>/<name>`, such as `daggry/plan` or `project/review`. Pattern `^[a-z][a-z0-9_]*/[a-z][a-z0-9_]*$`. |
| `id` | string | yes | draft | yes | Any string. |
| `body` | any JSON value | yes | draft | yes | Validated against the kind's schema before sealing. See [Artifact kinds](/reference/kinds). |
| `parents` | array of digests | yes | seal | yes | Each a 64-digit lowercase hex digest. Can be empty. |
| `producer` | string | yes | seal | yes | Any string. |
| `time` | integer | yes | seal | yes | 0 or more. Unix milliseconds. |
| `key_id` | string | yes | seal | yes | Names the public key that checks the signature. |
| `meta` | object | no | seal | yes, when present | See [Meta](#meta). Absent when empty. |
| `digest` | string | yes | seal | no | 64 lowercase hex digits. |
| `signature` | string | yes | seal | no | 128 lowercase hex digits (64 Ed25519 bytes). |

The envelope refuses unknown top-level fields. A draft with any field besides `kind`, `id` and `body` is an error, including any seal field and `meta`.

All hex in the format is lowercase and of exact length. Uppercase hex and wrong lengths are refused.

### Format and kind

`format` names the version of the envelope and of the body of every kind Daggry ships. `kind` names the schema of `body`. For a kind of your project or of an alias, the run lock of the same run pins the definition. A reader refuses a missing or malformed value and a `format` it does not know. The kinds and their bodies are in [Artifact kinds](/reference/kinds).

### Parents and prev

`parents` names artifacts by digest: the artifacts this one builds on. It is the artifact lineage. Code fills it when it seals, and the order is kept. It is not the same as `prev`, which is the position of an entry in the tenant's chain. See [Chain link](#chain-link). For which kind names which, see [What points at what](/reference/evidence-trail#what-points-at-what).

## Meta

`meta` is an optional map that code stamps at seal time. The digest and the signature cover it. An agent never writes it.

| Rule | Value |
|---|---|
| Key | `<namespace>/<key>`. Exactly one `/`. Each part is one or more ASCII letters, digits, `-` or `_`. |
| Value | A string, an integer or a boolean. |
| Refused values | `null`, an object, an array, a float. |
| Size | The canonical JSON of the whole map is at most 4096 bytes. 4096 is accepted. 4097 is refused. |
| Empty map | The same as no `meta`. It is absent from the canonical JSON and from the stored envelope. |

Do not put secrets, personal data, free text, or nested or large data in `meta`: the log is append-only and the digest covers `meta`, so nothing can be redacted.

### Stamped keys

The control plane stamps the `daggry/*` keys from its own state. It never takes them from a request or a draft. A key that does not apply is absent, never null or empty. A `meta` key is not a reference: `daggry/run` is a key, not a definition of `daggry`.

| Key | Value | Stamped on |
|---|---|---|
| `daggry/tenant` | string, the tenant id | every artifact |
| `daggry/run` | string, the run id | every artifact except a tenant observation |
| `daggry/job` | string, the job id | an artifact sealed for a job |
| `daggry/attempt` | integer, 1 or more: which try of the job this is, counted from the last sealed record | an artifact sealed while a runner works on a job |
| `daggry/step` | string, the step name | an artifact sealed in a step |
| `daggry/specialist` | string, the reference of the step's specialist, such as `project/developer` | an artifact an agent step sealed |
| `daggry/specialist_digest` | string, the digest of that specialist's whole folder | an artifact an agent step sealed |
| `daggry/engine` | string, the name of the engine entry that did the work, such as `coder` | an artifact an agent step sealed, a call of a model validator, and an approval that was read from words |
| `daggry/model` | string, the id of the model that did the work | the same artifacts as `daggry/engine` |

| Kinds | Keys |
|---|---|
| `run_lock`, `work_item` | tenant, run |
| `spec`, `plan`, `change`, a body of a kind of your own, `measurement`, `verdict` | tenant, run, job, attempt, step |
| Any of those, when an agent step sealed it | Also specialist, specialist_digest, engine and model. |
| A `verdict` of a model validator, and an approval that was read from words | Also engine and model. |
| An `approval`, and an `input` sealed while a step waits for a person | tenant, run, job, step. No `daggry/attempt`, because no runner works during the wait. |
| Any other `input`, and a `spec` a person hands in as a run input | tenant, run |
| `observation` | tenant, run, and the job, the attempt and the step it happened in, where there is one. An effect runs in the control plane, so the `observation` of an effect step carries the step and no attempt. A `usage` observation also carries engine and model. The `usage` of a call of the reader carries no step, because no step asked for it. |
| A tenant `observation` (`tenant-applied`, `key-rotated`, `start-skipped`, `start-refused`) | tenant only. It belongs to no run. |

`daggry/attempt` counts the tries of a job by a runner, from 1 for the first start. The count restarts at 1 when a record is sealed. A new runner that takes over after a crash is a retry of the job, and the number goes up. A resume after a wait for a person is not a retry: see [Tries of a job](/reference/workflow-rules#bounds). The key does not count the attempts of a step, which `attempts` in a workflow bounds. To tell the tries of a step apart, read the ids of the versions it sealed: `change-2`, `change-3`. See [Bounds](/reference/workflow-rules#bounds).

The two specialist keys say who did the work: which specialist, and which version of its folder, with its instructions and skills. The same reference and digest are pinned in the [run lock](/reference/kinds#daggry-run-lock). The two engine keys say which engine entry and which model did it. When an engine falls back to another, the record of each try names the one that answered. See [Engine failure](/reference/workflow-rules#engine-failure). Trace ids and a retention class are not stamped.

## Canonical JSON

The digest is taken over canonical JSON. Follow these rules to write it.

| Rule | Detail |
|---|---|
| Whitespace | None. |
| Object keys | Sorted by their UTF-8 bytes. |
| Arrays | Order is data and is kept. |
| Strings | Standard JSON strings. Non-ASCII characters stay as raw UTF-8. Control characters are escaped (`\n`, `\u0001`). |
| Numbers | Integers only, written in plain decimal, from -9223372036854775808 to 18446744073709551615. A float or any other number is refused. |

This is not RFC 8785 (JSON Canonicalization Scheme). It sorts keys by UTF-8 bytes where RFC 8785 sorts by UTF-16 code units, and it refuses non-integer numbers where RFC 8785 defines their output.

The stored log bytes are plain JSON and are not canonical. A reader recomputes the digest from the fields, so key order in the stored bytes does not matter.

::: details Canonical JSON test vectors
Each row gives the input text, the exact canonical bytes and the SHA-256 digest of those bytes. The published vector holds eight rows. These are rows 1, 3 and 5.

| Input | Canonical | SHA-256 |
|---|---|---|
| `{"a":1,"b":[true,null],"s":"x\"y"}` | `{"a":1,"b":[true,null],"s":"x\"y"}` | `33097a9c185ca15271b546a9ad468b0569567ddbb6da79fc87d8fe1e3f68d4e1` |
| `{"z":{"b":2,"a":[]},"y":"åß😀\n\u0001","x":-9223372036854775808}` | `{"x":-9223372036854775808,"y":"åß😀\n\u0001","z":{"a":[],"b":2}}` | `edce694621c2c45a170fd3d1bfe720536a2fc188ae13a203c005b2089e77b874` |
| `{}` | `{}` | `44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a` |

A number such as `1.5` has no canonical form and is refused.
:::

## Digest

The digest names an artifact by its content. It is SHA-256, written as 64 lowercase hex digits.

To compute the artifact digest:

1. Build an object with `format`, `kind`, `id`, `body`, `parents`, `producer`, `time` and `key_id`. Add `meta` only when it is not empty.
2. Write the object as canonical JSON.
3. Take the SHA-256 of those bytes.

The digest does not cover `digest` or `signature`. A change to any covered field makes the stored digest fail recomputation.

A blob is referenced by the SHA-256 of its raw bytes.

The digest that stands for "no history" is the genesis digest: 32 zero bytes, written as 64 `0` characters.

## Chain link

Each tenant has one chain of log entries. An entry's link ties it to the entry before it.

| Term | Meaning |
|---|---|
| `prev` | The link of the previous entry. The genesis digest for the first entry. |
| link | SHA-256 of the 32 raw bytes of `prev` followed by the 32 raw bytes of the artifact digest. 64 bytes go in. |
| head | The link of the last entry. |

A signed head kept outside the cluster lets a reader see that entries were dropped from the end of a chain.

### Lineage and log

An artifact sits in two chains.

| Chain | Made of | Answers |
|---|---|---|
| Lineage | `parents`: a verdict names the version it decides on and the measurements, a measurement names the version it measured, and a change names the plan and the change before it. | What did this record build on? |
| Log | `prev` and the link of each entry. | Has anything been changed, reordered or removed? |

For both orders with a diagram of the lineage, see [The evidence trail](/reference/evidence-trail#two-orders-time-and-lineage).

<ChainDiagram />

Each entry holds a digest, a link made from the previous link and that digest, and a signature over the link. Changing one byte in the first breaks every later link.

## Signature and key id

One Ed25519 key, held by the control plane, signs every artifact. The signature covers the 32 raw bytes of the entry's link. A signature therefore binds an artifact to its position in the chain. The key never enters a job's pod.

| Item | Rule |
|---|---|
| Signature | 64 Ed25519 bytes, as 128 lowercase hex digits. Checked with strict verification. |
| Key id | The text `ed25519-` followed by the first 16 hex digits of the SHA-256 of the 32-byte public key. |
| Public key | Served by key id, for every key that ever signed an entry. After a [key rotation](/reference/cli#daggry-key-rotate) each entry names the key that signed it, and a verifier takes the public key by that `key_id`. The `key-rotated` record is signed by the old key and carries the new public key in its body. From then on every entry must be signed by the key it names, and the old key must not sign again. A request `{ "key_id" }` answers `{ "key_id", "public_key" }`, the key as 64 lowercase hex digits. See [HTTP API](/reference/api). |

## Log entry

A log entry holds the previous link and one sealed artifact. Replace each `<...>` placeholder in this shape with a value.

```json
{
  "prev": "<link of the entry before, or the genesis digest>",
  "artifact": {
    "format": "evidence/envelope@1",
    "kind": "daggry/measurement",
    "id": "<artifact id>",
    "body": { "label": "head", "revision": "<version id>", "exit_code": 0, "validator": "project/links", "report": "document", "outcome": "pass", "findings": [] },
    "parents": ["<digest of each artifact this one builds on>"],
    "producer": "<who produced it>",
    "time": "<unix milliseconds, a number>",
    "key_id": "<id of the signing key>",
    "meta": {
      "daggry/tenant": "<tenant id>",
      "daggry/run": "<run id>",
      "daggry/job": "<job id>",
      "daggry/attempt": 1,
      "daggry/step": "<step name>"
    },
    "digest": "<digest>",
    "signature": "<signature>"
  }
}
```

| Placeholder | Meaning |
|---|---|
| `<link of the entry before, or the genesis digest>` | 64 lowercase hex digits. |
| `<version id>` | The version of the workspace the measurement is of. In a git workspace it is a commit. |
| `<unix milliseconds, a number>` | An integer, not a string. |
| `<tenant id>`, `<run id>`, `<job id>`, `<step name>` | The ids and the step name that the control plane stamps. |

## Verification errors

`daggry verify` stops at the first mismatch and prints one of these messages. For its five steps, see [How daggry verify walks the trail](/reference/evidence-trail#how-daggry-verify-walks-the-trail). For the command, see [CLI](/reference/cli). For the task, see [Verify a run](/guide/how-to/verify-a-run).

| Error | Meaning |
|---|---|
| `entry <i>: prev does not match the link of the entry before it` | The chain is broken or reordered. An entry was removed, reordered or replaced. |
| `entry <i>: digest does not match the content` | A covered field changed after the entry was sealed. |
| `entry <i>: no public key for key id <id>` | The key id is unknown: it is not in the key file and no `key-rotated` record that a trusted key signed introduced it. The signature cannot be checked. |
| `entry <i>: signed by a retired key` | An entry after a `key-rotated` record that the earlier key signed again. After a rotation every entry must be signed by the key the rotation names. |
| `entry <i>: signature does not verify` | The signature is wrong for this link and key. The entry was not sealed by the control plane's key. |
| `entry <i>: <canonicalisation failure>` | A field cannot be written as canonical JSON. |
| `blob <digest> does not hash to its digest` | A referenced blob changed: a stored file that the log references. |
| `entry <i>: parent <digest> is not an earlier entry` | A record names a parent that the trail does not hold before it. |
| `entry <i>: approval by <author>, who is not in a group the run pinned` | An approval whose author is not a member of the group the approval names, as the run lock of the same run pinned it. For an approval that names no group, such as an unfreeze grant: the author is not a member of a group the run pinned. |

`<i>` is the position of the entry in the chain, counted from 0.

The `meta`, number and format rules have their own error text.

| Message | Cause |
|---|---|
| `meta key "<key>" is not <namespace>/<key>` | A key without the one-slash form. |
| `meta takes <n> canonical bytes, over the cap of 4096` | The map is too large. |
| `meta value under "<key>" is not a scalar (a string, an integer or a boolean)` | A null, object or array value. |
| `number 1.5 is not an integer, so it has no canonical form` | A non-integer number. |
| `format "evidence/envelope@2" is a newer major than evidence/envelope@1 and unknown` | An unknown format version. |

## Worked example: recompute a digest and a link

Recompute a two-entry chain with the test vector on this page. The signing key is a deterministic test key (32 bytes, each `07`). It is published for implementers and is for tests only. It is not a key of any factory and signs nothing real.

The bodies are not valid `measurement` bodies. They show the envelope only, where `body` accepts any JSON value. `acme/source` is a test `meta` key, not a key Daggry stamps.

Key id: `ed25519-fe812c12f3ab4ce6`.

To recompute the digest and the link of the first entry, and then the second:

1. Remove `digest` and `signature` from the artifact.
2. Write the rest as canonical JSON.
3. Hash the bytes with SHA-256. The result is the digest.
4. Hash the 32 bytes of `prev` followed by the 32 bytes of the digest. The result is the link.
5. Use that link as `prev` of the next entry.

This script does steps 1 to 5 for both entries. Save it as `recompute.py` and run `python3 recompute.py`.

```python
import hashlib

# Entry 1: canonical bytes of every field except digest and signature.
c1 = (b'{"body":{"label":"head","n":0,"revision":"abc"},"format":"evidence/envelope@1",'
      b'"id":"m0","key_id":"ed25519-fe812c12f3ab4ce6","kind":"daggry/measurement",'
      b'"parents":[],"producer":"control","time":1000}')
genesis = bytes(32)
d1 = hashlib.sha256(c1).digest()
l1 = hashlib.sha256(genesis + d1).digest()
print("digest 1", d1.hex())
print("link 1  ", l1.hex())

# Entry 2: prev is link 1, and parents names digest 1.
c2 = (b'{"body":{"label":"head","n":1,"revision":"abc"},"format":"evidence/envelope@1",'
      b'"id":"m1","key_id":"ed25519-fe812c12f3ab4ce6","kind":"daggry/measurement",'
      b'"meta":{"acme/source":"s1"},"parents":["' + d1.hex().encode() + b'"],'
      b'"producer":"control","time":1001}')
d2 = hashlib.sha256(c2).digest()
l2 = hashlib.sha256(l1 + d2).digest()
print("digest 2", d2.hex())
print("link 2  ", l2.hex())
```

The expected output:

```text
digest 1 433f75b84a17243a46392ca72e7a4fdb18f85846e0036842b396bda6def68dac
link 1   6fa9722e12a6b5a382188aab5937671649f43445ee884916395696ceb396aea2
digest 2 f9591ad3e2186eb1216d1b4e053377b0b2dc8bd4390ea361fb45340e517f729d
link 2   21a542d63899ae41ccdb256ad0a3195de90a9605618daf3eda6e3d153ffbcdd0
```

`link 1` is the `prev` of entry 2. `link 2` is the chain head recorded in the vector. The signature of each entry is an Ed25519 signature over the 32 bytes of that entry's link. The Python standard library has no Ed25519, so the script does not check signatures.

::: details The two-entry test vector
```json
{
  "entries": [
    {
      "artifact": {
        "body": { "label": "head", "n": 0, "revision": "abc" },
        "digest": "433f75b84a17243a46392ca72e7a4fdb18f85846e0036842b396bda6def68dac",
        "format": "evidence/envelope@1",
        "id": "m0",
        "key_id": "ed25519-fe812c12f3ab4ce6",
        "kind": "daggry/measurement",
        "parents": [],
        "producer": "control",
        "signature": "7688e44f7a4b077da19375be43592cc89327ee090a7d16a41c3049ee5bab863be284d9342cdea0178948d87e080d29990b45fc225e06b378db15265a5e9a7909",
        "time": 1000
      },
      "prev": "0000000000000000000000000000000000000000000000000000000000000000"
    },
    {
      "artifact": {
        "body": { "label": "head", "n": 1, "revision": "abc" },
        "digest": "f9591ad3e2186eb1216d1b4e053377b0b2dc8bd4390ea361fb45340e517f729d",
        "format": "evidence/envelope@1",
        "id": "m1",
        "key_id": "ed25519-fe812c12f3ab4ce6",
        "kind": "daggry/measurement",
        "meta": { "acme/source": "s1" },
        "parents": ["433f75b84a17243a46392ca72e7a4fdb18f85846e0036842b396bda6def68dac"],
        "producer": "control",
        "signature": "0c4b6f0193e81be922e286545cb787c157724ea7a328936a414fa2433f161fcb1d1b85e97684f767eaf64424caac9449b239879a7ef3d12a816bb94bb99a890e",
        "time": 1001
      },
      "prev": "6fa9722e12a6b5a382188aab5937671649f43445ee884916395696ceb396aea2"
    }
  ],
  "head": "21a542d63899ae41ccdb256ad0a3195de90a9605618daf3eda6e3d153ffbcdd0",
  "key_id": "ed25519-fe812c12f3ab4ce6",
  "secret_hex": "0707070707070707070707070707070707070707070707070707070707070707"
}
```

`secret_hex` is the test-only signing key of this vector. Do not reuse it.
:::

## Envelope JSON Schema

::: details evidence/envelope@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "evidence/envelope@1",
  "title": "evidence/envelope@1: the sealed artifact envelope",
  "description": "The envelope of every record of the evidence trail: a kind, a body, its parents, and the digest and signature that seal them.",
  "type": "object",
  "required": [
    "format",
    "kind",
    "id",
    "body",
    "parents",
    "producer",
    "time",
    "key_id",
    "digest",
    "signature"
  ],
  "additionalProperties": false,
  "properties": {
    "format": {
      "const": "evidence/envelope@1",
      "description": "Always evidence/envelope@1."
    },
    "kind": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*/[a-z][a-z0-9_]*$",
      "description": "The kind of the body, as a reference, such as daggry/verdict."
    },
    "id": {
      "type": "string",
      "description": "The id of the record, such as change-2."
    },
    "body": {
      "description": "The record. It is valid against the schema of its kind."
    },
    "parents": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/digest"
      },
      "description": "The digests of the records this one follows from. It can be empty."
    },
    "producer": {
      "type": "string",
      "description": "Who or what produced the record."
    },
    "time": {
      "type": "integer",
      "minimum": 0,
      "description": "When the record was sealed, in Unix milliseconds."
    },
    "key_id": {
      "type": "string",
      "description": "The public key that checks the signature."
    },
    "meta": {
      "type": "object",
      "additionalProperties": {
        "type": [
          "string",
          "integer",
          "boolean"
        ]
      },
      "propertyNames": {
        "pattern": "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$"
      },
      "minProperties": 1,
      "description": "Keys that code stamps at seal time, each <namespace>/<key>. They are part of the digest. Absent when empty. Its canonical JSON is at most 4096 bytes."
    },
    "digest": {
      "$ref": "#/$defs/digest",
      "description": "The digest of the record."
    },
    "signature": {
      "type": "string",
      "pattern": "^[0-9a-f]{128}$",
      "description": "The Ed25519 signature over the 32 raw bytes of the link, as 128 lowercase hex digits."
    }
  },
  "$defs": {
    "digest": {
      "type": "string",
      "pattern": "^[0-9a-f]{64}$",
      "description": "A SHA-256 digest, as 64 lowercase hex digits."
    }
  }
}
```
:::

## Next steps

Next, read what each record holds in [Artifact kinds](/reference/kinds).
