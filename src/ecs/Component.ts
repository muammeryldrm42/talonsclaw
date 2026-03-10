/**
 * Base component type. Components are pure data — no logic.
 * Each component type has a unique static `type` string used as the key.
 */
export interface Component {
  readonly type: string;
}

/** Helper type to extract the component type string */
export type ComponentType<T extends Component> = T['type'];
