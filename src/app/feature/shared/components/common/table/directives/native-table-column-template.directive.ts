import { Directive, TemplateRef, inject, input } from '@angular/core';

/**
 * Usage from the parent that hosts <app-native-table>:
 *
 * <app-native-table [columns]="columns" [data]="data" [actions]="actions">
 *   <ng-template appColumnTemplate="status" let-value let-row="row" let-col="column">
 *     <span class="status-pill" [ngClass]="value ? 'is-active' : 'is-inactive'">
 *       {{ (value ? 'shared.active' : 'shared.notActive') | translate }}
 *     </span>
 *   </ng-template>
 * </app-native-table>
 *
 * `appColumnTemplate` must match `col.field` exactly. The template context exposes:
 *  - $implicit / value -> rowData[col.field]
 *  - row               -> the full row object
 *  - column            -> the column definition (INativeTableColumn)
 */
@Directive({
  selector: '[appColumnTemplate]',
  standalone: true,
})
export class NativeTableColumnTemplateDirective {
  field = input.required<string>({ alias: 'appColumnTemplate' });
  templateRef = inject<TemplateRef<any>>(TemplateRef);
}
