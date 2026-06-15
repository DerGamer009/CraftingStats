package dev.craftingstats.sdk.internal;

import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

class JsonWriterTest {

    @Test
    void writesPrimitives() {
        assertEquals("null", JsonWriter.write(null));
        assertEquals("true", JsonWriter.write(Boolean.TRUE));
        assertEquals("42", JsonWriter.write(42));
        assertEquals("\"hi\"", JsonWriter.write("hi"));
    }

    @Test
    void escapesStrings() {
        assertEquals("\"a\\\"b\\\\c\\n\"", JsonWriter.write("a\"b\\c\n"));
    }

    @Test
    void writesNestedStructures() {
        Map<String, Object> map = new LinkedHashMap<String, Object>();
        map.put("name", "demo");
        map.put("count", 3);
        map.put("flags", Arrays.asList(true, false));
        assertEquals(
                "{\"name\":\"demo\",\"count\":3,\"flags\":[true,false]}",
                JsonWriter.write(map));
    }
}
