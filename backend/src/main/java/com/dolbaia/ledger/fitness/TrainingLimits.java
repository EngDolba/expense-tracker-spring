package com.dolbaia.ledger.fitness;

import static java.lang.annotation.ElementType.ANNOTATION_TYPE;
import static java.lang.annotation.ElementType.CONSTRUCTOR;
import static java.lang.annotation.ElementType.FIELD;
import static java.lang.annotation.ElementType.METHOD;
import static java.lang.annotation.ElementType.PARAMETER;
import static java.lang.annotation.ElementType.TYPE_USE;
import static java.lang.annotation.RetentionPolicy.RUNTIME;

import java.lang.annotation.Retention;
import java.lang.annotation.Target;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

/**
 * The limits shared with the runner UI, one composed constraint each: 0-2000 kg
 * in steps of 0.01, 1-200 reps, 1-20 sets. Each violation reports the message
 * of the constraint it broke.
 */
public final class TrainingLimits {

    private TrainingLimits() {}

    @DecimalMin("0") @DecimalMax("2000") @Digits(integer = 4, fraction = 2)
    @Constraint(validatedBy = {})
    @Target({METHOD, FIELD, ANNOTATION_TYPE, CONSTRUCTOR, PARAMETER, TYPE_USE})
    @Retention(RUNTIME)
    public @interface Weight {
        String message() default "must be a weight from 0 to 2000 kg";
        Class<?>[] groups() default {};
        Class<? extends Payload>[] payload() default {};
    }

    @Min(1) @Max(200)
    @Constraint(validatedBy = {})
    @Target({METHOD, FIELD, ANNOTATION_TYPE, CONSTRUCTOR, PARAMETER, TYPE_USE})
    @Retention(RUNTIME)
    public @interface Reps {
        String message() default "must be from 1 to 200 reps";
        Class<?>[] groups() default {};
        Class<? extends Payload>[] payload() default {};
    }

    @Min(1) @Max(20)
    @Constraint(validatedBy = {})
    @Target({METHOD, FIELD, ANNOTATION_TYPE, CONSTRUCTOR, PARAMETER, TYPE_USE})
    @Retention(RUNTIME)
    public @interface SetCount {
        String message() default "must be from 1 to 20 sets";
        Class<?>[] groups() default {};
        Class<? extends Payload>[] payload() default {};
    }
}
