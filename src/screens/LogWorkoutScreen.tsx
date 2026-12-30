import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  ChevronDown,
  CircleAlert,
  Clock3,
  Plus,
  UserRound,
  X,
} from 'lucide-react'
import { TopoPattern } from '../components/TopoPattern'
import { WorkoutTypeIcon } from '../components/WorkoutTypeIcon'
import {
  buildNewWorkout,
  calculatePoints,
  DEFAULT_DURATION,
  DEFAULT_NAME,
  MAX_NAME_LENGTH,
  MAX_NOTE_LENGTH,
  validateWorkoutForm,
  WORKOUT_TYPES,
} from '../lib/workouts'
import type {
  NewWorkout,
  Workout,
  WorkoutFormValues,
  WorkoutType,
} from '../lib/types'

const NAME_STORAGE_KEY = 'marivalry:athlete-name'

function readStoredName(): string {
  try {
    return window.localStorage.getItem(NAME_STORAGE_KEY) ?? DEFAULT_NAME
  } catch {
    return DEFAULT_NAME
  }
}

interface FieldTouched {
  name?: boolean
  duration?: boolean
  note?: boolean
}

interface LogWorkoutScreenProps {
  addWorkout: (input: NewWorkout) => Promise<Workout>
  onSaved: (workout: Workout) => void
}

export function LogWorkoutScreen({ addWorkout, onSaved }: LogWorkoutScreenProps) {
  const [values, setValues] = useState<WorkoutFormValues>(() => ({
    name: readStoredName(),
    duration: String(DEFAULT_DURATION),
    type: 'strength',
    note: '',
  }))
  const [touched, setTouched] = useState<FieldTouched>({})
  const [noteOpen, setNoteOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const submittingRef = useRef(false)

  useEffect(() => {
    if (!values.name.trim()) return
    try {
      window.localStorage.setItem(NAME_STORAGE_KEY, values.name.trim())
    } catch {
      // Storage can be unavailable in private browsing; the form still works.
    }
  }, [values.name])

  const validationErrors = useMemo(() => validateWorkoutForm(values), [values])
  const durationMinutes = Number(values.duration || 0)
  const points = calculatePoints(durationMinutes)

  const visibleErrors = {
    name: touched.name ? validationErrors.name : undefined,
    duration: touched.duration ? validationErrors.duration : undefined,
    note: touched.note ? validationErrors.note : undefined,
  }

  function updateField<K extends keyof WorkoutFormValues>(
    field: K,
    value: WorkoutFormValues[K],
  ) {
    setValues((previous) => ({ ...previous, [field]: value }))
    if (submitError) setSubmitError(null)
  }

  function handleDurationChange(rawValue: string) {
    const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 4)
    updateField('duration', digitsOnly)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingRef.current) return
    setTouched({ name: true, duration: true, note: true })

    if (Object.keys(validationErrors).length > 0) {
      window.requestAnimationFrame(() => {
        formRef.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus()
      })
      return
    }

    submittingRef.current = true
    setIsSubmitting(true)
    setSubmitError(null)

    void (async () => {
      try {
        const workout = await addWorkout(buildNewWorkout(values))
        setValues((previous) => ({
          name: previous.name,
          duration: String(DEFAULT_DURATION),
          type: 'strength',
          note: '',
        }))
        setTouched({})
        setNoteOpen(false)
        onSaved(workout)
      } catch (error) {
        setSubmitError(
          error instanceof Error
            ? error.message
            : 'Something went wrong while saving your workout. Please try again.',
        )
      } finally {
        submittingRef.current = false
        setIsSubmitting(false)
      }
    })()
  }

  return (
    <>
      <h1 className="page-title">Log a workout</h1>

      <section className="points-card" aria-label="Points for this workout">
        <div className="points-card__content">
          <p className="points-card__eyebrow">POINTS EARNED</p>
          <p className="points-card__value" aria-live="polite" aria-atomic="true">
            +{points.toLocaleString('en-US')}
          </p>
          <p className="points-card__caption">For this workout</p>
        </div>
        <TopoPattern />
      </section>

      <form ref={formRef} className="workout-form" onSubmit={handleSubmit} noValidate>
        <div className="section-heading">
          <h2>Workout details</h2>
          <span className="section-heading__rule" aria-hidden="true" />
        </div>

        <div className="field">
          <label htmlFor="athlete-name">Name</label>
          <div className={`input-wrap${visibleErrors.name ? ' has-error' : ''}`}>
            <UserRound className="input-icon" size={17} strokeWidth={1.7} aria-hidden="true" />
            <input
              id="athlete-name"
              name="name"
              type="text"
              value={values.name}
              onChange={(event) => updateField('name', event.target.value)}
              onBlur={() => setTouched((previous) => ({ ...previous, name: true }))}
              placeholder="Your name"
              autoComplete="name"
              maxLength={MAX_NAME_LENGTH + 20}
              aria-invalid={Boolean(visibleErrors.name)}
              aria-describedby={visibleErrors.name ? 'athlete-name-error' : undefined}
              disabled={isSubmitting}
            />
          </div>
          {visibleErrors.name && (
            <p className="field-error" id="athlete-name-error" role="alert">
              {visibleErrors.name}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="duration">Time</label>
          <div className={`input-wrap${visibleErrors.duration ? ' has-error' : ''}`}>
            <Clock3 className="input-icon" size={17} strokeWidth={1.7} aria-hidden="true" />
            <input
              id="duration"
              name="duration"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={values.duration}
              onChange={(event) => handleDurationChange(event.target.value)}
              onBlur={() => setTouched((previous) => ({ ...previous, duration: true }))}
              placeholder="30"
              autoComplete="off"
              aria-invalid={Boolean(visibleErrors.duration)}
              aria-describedby={
                visibleErrors.duration ? 'duration-error duration-hint' : 'duration-hint'
              }
              disabled={isSubmitting}
            />
            <span className="input-suffix" id="duration-hint">
              min
            </span>
          </div>
          {visibleErrors.duration && (
            <p className="field-error" id="duration-error" role="alert">
              {visibleErrors.duration}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="workout-type">Workout type</label>
          <div className="input-wrap select-wrap">
            <span className="input-icon" aria-hidden="true">
              <WorkoutTypeIcon type={values.type} size={17} strokeWidth={1.8} />
            </span>
            <select
              id="workout-type"
              name="workout-type"
              value={values.type}
              onChange={(event) => updateField('type', event.target.value as WorkoutType)}
              disabled={isSubmitting}
            >
              {WORKOUT_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="select-chevron"
              size={17}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </div>
        </div>

        {noteOpen ? (
          <div className="field field--note">
            <div className="field-label-row">
              <label htmlFor="workout-note">
                Note <span className="label-optional">(optional)</span>
              </label>
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setNoteOpen(false)
                  updateField('note', '')
                  setTouched((previous) => ({ ...previous, note: false }))
                }}
                disabled={isSubmitting}
              >
                <X size={12} strokeWidth={2.2} aria-hidden="true" />
                Remove
              </button>
            </div>
            <div className={`input-wrap textarea-wrap${visibleErrors.note ? ' has-error' : ''}`}>
              <textarea
                id="workout-note"
                name="note"
                rows={2}
                value={values.note}
                onChange={(event) => updateField('note', event.target.value)}
                onBlur={() => setTouched((previous) => ({ ...previous, note: true }))}
                placeholder="How did it go?"
                maxLength={MAX_NOTE_LENGTH + 40}
                aria-invalid={Boolean(visibleErrors.note)}
                aria-describedby={visibleErrors.note ? 'workout-note-error' : undefined}
                disabled={isSubmitting}
              />
            </div>
            <div className="field-meta">
              {visibleErrors.note ? (
                <p className="field-error" id="workout-note-error" role="alert">
                  {visibleErrors.note}
                </p>
              ) : (
                <span />
              )}
              <span className="character-count">
                {values.note.trim().length}/{MAX_NOTE_LENGTH}
              </span>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="note-toggle"
            onClick={() => setNoteOpen(true)}
            disabled={isSubmitting}
          >
            <Plus size={14} strokeWidth={2.1} aria-hidden="true" />
            Add a note <span>(optional)</span>
          </button>
        )}

        {submitError && (
          <div className="form-alert" role="alert">
            <CircleAlert size={16} strokeWidth={2} aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <button
          type="submit"
          className="button button--primary submit-button"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Saving workout…
            </>
          ) : (
            <>
              Submit workout
              <ArrowRight size={18} strokeWidth={2.1} aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </>
  )
}
