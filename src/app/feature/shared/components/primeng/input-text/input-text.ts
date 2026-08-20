import { CommonModule } from '@angular/common';
import { Component, EventEmitter, forwardRef, input, output } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { InputText } from 'primeng/inputtext';

@Component({
  selector: 'app-input-text',
  standalone: true,
  imports: [CommonModule, FormsModule, InputTextModule, InputText],
  templateUrl: './input-text.html',
  styleUrls: ['./input-text.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputTextComponent),
      multi: true,
    },
  ],
})
export class InputTextComponent implements ControlValueAccessor {
  value: string | undefined;
  disabled: boolean = false;

  readonly required = input(false);
  readonly readonly = input(false);
  readonly hidden = input(false);
  readonly maxlength = input<number | null>(null);
  readonly placeholder = input('');
  readonly hasError = input(false);
  readonly isSearchable = input(false);
  readonly canClear = input(false);
  readonly withoutBorder = input(false);
  readonly emitOnBlur = input(true);
  readonly inputId = input('');
  readonly inputName = input('');
  readonly autoComplete = input(true);
  readonly prefixIcon = input('');
  readonly suffixIcon = input('');
  readonly prefixText = input('');
  readonly suffixText = input('');
  readonly iconType = input<'icon' | 'image'>('icon');
  readonly type = input<'password' | 'email' | 'text'>('text');
  readonly prefixMethod = input<(action?: any) => void>(() => {});
  readonly suffixMethod = input<(action?: any) => void>(() => {});
  readonly suffixActionIndex = input<number>();
  readonly suffixIconClicked = output<number | undefined>();
  readonly inputTextChanged = output<string>();
  readonly enterPressed = output<void>();

  textChanged = new Subject<string>();

  /**
   * Subscribes to the textChanged Subject, waits until the user stops
   * typing for 400ms (debounceTime), and only fires when the value
   * actually changed since last time (distinctUntilChanged) before
   * emitting inputTextChanged to the parent.
   * This is the path used when emitOnBlur() = false.
   */
  constructor() {
    this.textChanged
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe((value) => {
        this.inputTextChanged.emit(value);
      });
  }

  /**
   * Runs on every (input) event while the user is typing in the field.
   * Takes the value (either a plain string or an Event), trims it,
   * updates value, and calls onChange/onTouched (CVA) so the form
   * (formControl/ngModel) updates immediately regardless of emitOnBlur.
   * If emitOnBlur() = false, the value is also pushed to textChanged so
   * inputTextChanged is emitted debounced while the user is still typing.
   */
  emitInputTextValue(value: any): void {
    const inputValue: string = typeof value === 'string' ? value.trim() : (value?.target?.value ?? '').trim();

    this.value = inputValue;
    this.onChange(inputValue);
    this.onTouched(inputValue);

    // Fix: emit through exactly ONE path.
    // - emitOnBlur = true  -> inputTextChanged is only fired from onBlur().
    // - emitOnBlur = false -> inputTextChanged is fired here, debounced,
    //   while the user is typing.
    if (!this.emitOnBlur()) {
      this.textChanged.next(inputValue);
    }
  }

  /**
   * Runs when the field loses focus (blur).
   * Trims the current value and updates the form via onChange/onTouched.
   * If emitOnBlur() = true, this is the only place inputTextChanged is
   * emitted from, and it's emitted immediately without the debounce.
   */
  onBlur(): void {
    // Fix: trim consistently, same as emitInputTextValue does while typing.
    const trimmedValue = (this.value ?? '').trim();
    this.value = trimmedValue;

    this.onChange(trimmedValue);
    this.onTouched(trimmedValue);

    if (this.emitOnBlur()) {
      // Emitted directly (not through textChanged/debounce) — blur is a
      // single discrete event, no need to wait 400ms for it.
      this.inputTextChanged.emit(trimmedValue);
    }
  }

  /**
   * Runs when the user clicks the clear (X) button.
   * Empties the field's value, updates the form via onChange/onTouched,
   * and emits inputTextChanged immediately (no debounce) since this is
   * an explicit, direct user action rather than regular typing.
   */
  removeText(): void {
    this.value = '';
    this.onChange(this.value);
    this.onTouched(this.value);
    // Fix: clearing is an explicit, immediate user action — don't make it
    // wait on the 400ms debounce like normal typing does.
    this.inputTextChanged.emit(this.value);
  }

  /** Default no-op implementation until Angular replaces it via registerOnChange. */
  onChange = (value: any): any => value;
  /** Default no-op implementation until Angular replaces it via registerOnTouched. */
  onTouched = (value: any): any => value;

  /**
   * Called automatically by Angular whenever the form control
   * (formControl/ngModel) is updated from outside (e.g. patchValue or
   * setValue), so the new value is reflected inside the field.
   */
  writeValue(value: any): void {
    this.value = value ?? '';
  }

  /**
   * Called once by Angular to register the callback that must run
   * whenever the value changes from inside the component; we store it
   * in onChange.
   */
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  /**
   * Called once by Angular to register the callback that must run
   * when the field becomes "touched"; we store it in onTouched.
   */
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  /** Called by Angular when the form control's disabled state changes. */
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  /** Runs when the user clicks the icon/image at the end of the field. */
  onSuffixIconClicked(): void {
    this.suffixIconClicked.emit(this.suffixActionIndex());
  }

  /** Runs when the user presses Enter while inside the field. */
  onEnter() {
    this.enterPressed.emit();
  }
}